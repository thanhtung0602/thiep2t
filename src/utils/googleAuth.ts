export interface GoogleCredentialResponse {
  credential: string;
  select_by?: string;
}

interface GoogleIdConfiguration {
  client_id: string;
  callback: (response: GoogleCredentialResponse) => void;
  auto_select?: boolean;
  cancel_on_tap_outside?: boolean;
}

interface GoogleRenderButtonOptions {
  type?: 'standard' | 'icon';
  theme?: 'outline' | 'filled_blue' | 'filled_black';
  size?: 'large' | 'medium' | 'small';
  text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
  shape?: 'rectangular' | 'pill' | 'circle' | 'square';
  logo_alignment?: 'left' | 'center';
  width?: number;
  locale?: string;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: GoogleIdConfiguration) => void;
          renderButton: (parent: HTMLElement, options: GoogleRenderButtonOptions) => void;
          prompt: () => void;
        };
      };
    };
  }
}

const GSI_SCRIPT_ID = 'google-identity-services-sdk';
const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

let gsiLoadPromise: Promise<void> | null = null;

export function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Sign-In chỉ hoạt động trên trình duyệt.'));
  }

  if (window.google?.accounts?.id) {
    return Promise.resolve();
  }

  if (gsiLoadPromise) {
    return gsiLoadPromise;
  }

  gsiLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.getElementById(GSI_SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      if (window.google?.accounts?.id) {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => {
          gsiLoadPromise = null;
          reject(new Error('Không thể tải Google Identity Services.'));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.id = GSI_SCRIPT_ID;
    script.src = GSI_SCRIPT_SRC;
    script.async = true;
    script.defer = true;

    const timeout = window.setTimeout(() => {
      gsiLoadPromise = null;
      reject(new Error('Quá thời gian kết nối tới Google Sign-In.'));
    }, 10000);

    script.onload = () => {
      window.clearTimeout(timeout);
      if (window.google?.accounts?.id) {
        resolve();
      } else {
        gsiLoadPromise = null;
        reject(new Error('Google Sign-In chưa sẵn sàng trên trình duyệt.'));
      }
    };

    script.onerror = () => {
      window.clearTimeout(timeout);
      gsiLoadPromise = null;
      reject(new Error('Không thể tải SDK Google. Vui lòng tắt trình chặn quảng cáo hoặc thử lại.'));
    };

    document.head.appendChild(script);
  });

  return gsiLoadPromise;
}
