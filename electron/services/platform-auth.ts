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
  /** 页面加载后执行的初始化脚本（如模拟 iframe 父页下发配置消息） */
  initJs?: string;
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
    // 虎牙无独立登录页：此 URL 即首页登录弹窗的 iframe 内容页，小窗加载=只显示弹窗部分。
    // 该页是纯 iframe 子页：加载后向父页报到（_loginPageOnload），等父页 postMessage 下发
    // {origin:"udbSdkWeb", opt, fnName} 才初始化 SDK 并渲染表单——独立加载没有父页会永远空白，
    // 故页面加载后自补这条父页消息（embedDom 隐藏自带关闭按钮，窗口即弹窗本体）。
    // opt 必须带 loginCallback（真实首页 cfg：l.huya.com udbport2 huyaCallback）：登录成功后
    // 弹窗页若无此字段只往父页 postMessage(_loginSuccess) 然后干等（独立加载=无任何反应）；
    // 有此字段则自行跳转 callback&loginTime=..&sign=.. 完成 cookie 交换，被轮询捕获自动关窗。
    // 判定 cookie 放宽为多候选（交换端种的不止一个，逐个实测确认）：udb_l/udb_wession/udb_uid/username。
    name: '虎牙',
    loginUrl: 'https://aq.huya.com/p/udb_login.html',
    domains: ['.huya.com'],
    authCookies: ['udb_l', 'udb_wession', 'udb_uid', 'username'],
    // 弹窗内容天然尺寸（页面自带 _setLayerStyle 口径 712×410）
    winSize: { width: 712, height: 410 },
    initJs: [
      // JS 异常转发到 console（接主进程诊断日志）
      "window.addEventListener('error',function(e){console.error('[huya-login-err]',e.message,e.filename,e.lineno)})",
      `window.postMessage(JSON.stringify({origin:"udbSdkWeb",fnName:"login",opt:${JSON.stringify({
        embedDom: true,
        loginCallback: 'https://l.huya.com/udb_web/udbport2.php?m=HuyaLogin&do=huyaCallback',
        loginAuthCallback: 'https://l.huya.com/udb_web/udbport2.php?m=HuyaLogin&do=thirdCallback',
        logoutCallback: 'https://l.huya.com/udb_web/udbport2.php?m=HuyaLogin&do=huyaLogout',
        pageUrl: 'https://www.huya.com/',
        pageReferrerUrl: 'https://www.huya.com/',
        version: '2.0',
      })}}),"*")`,
    ].join(';'),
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

/** 解绑：清除持久化 cookie 并移除会话中该平台域的全部 cookie（登录态彻底失效） */
export async function unbindPlatform(id: PlatformId): Promise<void> {
  platformAuthStore.set(id, null);
  const spec = PLATFORM_AUTH[id];
  const cookies = await session.defaultSession.cookies.get({});
  const scoped = cookies.filter((c) => spec.domains.some((d) => inDomain(c.domain ?? '', d)));
  for (const c of scoped) {
    const host = (c.domain ?? '').replace(/^\./, '');
    await session.defaultSession.cookies.remove(`https://${host}${c.path ?? '/'}`, c.name);
  }
  log.info('platform unbound:', id, ', cleared cookies =', scoped.length);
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
        const authed = spec.authCookies.find((name) =>
          scoped.some((c) => c.name === name && c.value),
        );
        if (!authed) return;
        const cookieStr = scoped.map((c) => `${c.name}=${c.value}`).join('; ');
        platformAuthStore.set(id, cookieStr);
        log.info('platform auth captured:', id, 'hit =', authed, ', cookies =', scoped.length);
        finish({ ok: true, cookieCount: scoped.length });
      } catch (err) {
        log.error('platform auth poll failed', err);
      }
    }

    const poll = setInterval(() => void check(), 1000);
    win.on('closed', () => finish({ ok: false, cancelled: true }));
    win.webContents.on('did-finish-load', async () => {
      const url = win.webContents.getURL().split('?')[0];
      // 仅在登录页本体执行 initJs（登录成功后会跳转 callback 交换页，不重放）
      if (spec.initJs && url === spec.loginUrl.split('?')[0]) {
        void win.webContents.executeJavaScript(spec.initJs).catch((err) => {
          log.warn(`[login-win ${id}] initJs failed`, err);
        });
        return;
      }
      // 交换页等导航后：dump cookie 名单取证（判定不中时据此校准 authCookies）
      try {
        const cookies = await session.defaultSession.cookies.get({});
        const names = cookies
          .filter((c) => spec.domains.some((d) => inDomain(c.domain ?? '', d)))
          .map((c) => `${c.name}@${c.domain}`)
          .join(', ');
        log.info(`[login-win ${id}] cookies after nav ${url}:`, names);
      } catch (err) {
        log.warn(`[login-win ${id}] cookie dump failed`, err);
      }
    });
    void win.loadURL(spec.loginUrl);
  });
}
