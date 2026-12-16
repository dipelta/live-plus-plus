import { BrowserWindow, session } from 'electron';
import Store from 'electron-store';
import log from 'electron-log';
import type { PlatformId, PlatformLoginResult } from '../../src/ipc/contract';

interface PlatformAuthSpec {
  name: string;
  /** 平台 web 登录地址 */
  loginUrl: string;
  /** cookie 收集域 */
  domains: string[];
  /** 登录成功判定 cookie（任一存在即视为已登录） */
  authCookies: string[];
  /** 登录窗尺寸（弹窗型登录页用量体小窗，缺省 1024×720） */
  winSize?: { width: number; height: number };
}

/** 平台登录（FR-11-2 绑定）：弹出平台官网登录页，登录成功后抓取 cookie */
const PLATFORM_AUTH: Record<PlatformId, PlatformAuthSpec> = {
  douyu: {
    name: '斗鱼',
    loginUrl: 'https://passport.douyu.com/member/login',
    domains: ['.douyu.com'],
    authCookies: ['acf_auth'],
  },
  bilibili: {
    name: '哔哩哔哩',
    loginUrl: 'https://passport.bilibili.com/login',
    domains: ['.bilibili.com'],
    authCookies: ['SESSDATA'],
  },
  huya: {
    // 虎牙无独立登录页：此 URL 即首页登录弹窗的 iframe 内容页，小窗加载=只显示弹窗部分
    name: '虎牙',
    loginUrl: 'https://aq.huya.com/p/udb_login.html',
    domains: ['.huya.com'],
    authCookies: ['udb_l'],
    // 弹窗内容天然尺寸（左扫码栏 292 + 右表单 420，border-box；过窄会把 JS 渲染内容挤出可视区）
    winSize: { width: 720, height: 520 },
  },
};

/** 平台 cookie 持久化（后续同步上传用；不下发渲染层） */
export const platformAuthStore = new Store<Record<PlatformId, string | null>>({
  name: 'platform-auth',
  defaults: { douyu: null, bilibili: null, huya: null },
});

export function isPlatformBound(id: PlatformId): boolean {
  return Boolean(platformAuthStore.get(id));
}

function inDomain(cookieDomain: string, suffix: string): boolean {
  return cookieDomain === suffix.replace(/^\./, '') || cookieDomain.endsWith(suffix);
}

/**
 * 打开平台登录窗：轮询默认 session cookie，命中鉴权 cookie 即视为登录成功——
 * 收集该平台域下全部 cookie 序列化持久化，关窗回执；用户手动关窗=取消。
 */
export function openPlatformLogin(id: PlatformId): Promise<PlatformLoginResult> {
  const spec = PLATFORM_AUTH[id];
  return new Promise((resolve) => {
    const win = new BrowserWindow({
      width: spec.winSize?.width ?? 1024,
      height: spec.winSize?.height ?? 720,
      useContentSize: true,
      title: `${spec.name}登录`,
      autoHideMenuBar: true,
    });
    let done = false;
    log.info(
      `login window opened: ${id} (${spec.loginUrl}, ${spec.winSize?.width ?? 1024}x${spec.winSize?.height ?? 720})`,
    );

    // 剥离 Electron/应用标识（部分站点脚本对非浏览器 UA 降级/不渲染）
    win.webContents.setUserAgent(
      win.webContents
        .getUserAgent()
        .replace(/\sElectron\/\S+/, '')
        .replace(/\slive-plus-plus\/\S+/, ''),
    );

    // 诊断日志：登录窗脚本报错/加载失败时可在日志中取证
    win.webContents.on('console-message', (_e, _level, message) => {
      log.debug(`[login-win ${id}]`, message);
    });
    win.webContents.on('did-fail-load', (_e, code, desc, url) => {
      log.warn(`[login-win ${id}] did-fail-load:`, code, desc, url);
    });

    function finish(result: PlatformLoginResult): void {
      if (done) return;
      done = true;
      clearInterval(poll);
      if (!win.isDestroyed()) win.destroy();
      log.info(
        `login window closed: ${id} ->`,
        result.ok ? `ok (cookies = ${result.cookieCount ?? 0})` : result.cancelled ? 'cancelled' : 'failed',
      );
      resolve(result);
    }

    async function check(): Promise<void> {
      try {
        const cookies = await session.defaultSession.cookies.get({});
        const scoped = cookies.filter((c) =>
          spec.domains.some((d) => inDomain(c.domain ?? '', d)),
        );
        const authed = spec.authCookies.some((name) =>
          scoped.some((c) => c.name === name && c.value),
        );
        if (!authed) return;
        const cookieStr = scoped.map((c) => `${c.name}=${c.value}`).join('; ');
        platformAuthStore.set(id, cookieStr);
        log.info('platform auth captured:', id, 'cookies =', scoped.length);
        finish({ ok: true, cookieCount: scoped.length });
      } catch (err) {
        log.error('platform auth poll failed', err);
      }
    }

    const poll = setInterval(() => void check(), 1000);
    win.on('closed', () => finish({ ok: false, cancelled: true }));
    void win.loadURL(spec.loginUrl);
  });
}
