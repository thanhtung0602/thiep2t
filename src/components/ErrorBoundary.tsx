import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Đã xảy ra lỗi hiển thị không mong muốn.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[CuoiOnline ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#FBF9F6] px-4 text-center text-[#2C2824]">
          <div className="max-w-md rounded-3xl border border-[#E6DDD3] bg-white p-8 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A88652]">
              Thông báo hệ thống
            </p>
            <h1 className="mt-2 font-serif text-2xl font-medium">
              Rất tiếc, đã có sự cố hiển thị
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#6B645C]">
              Trang vừa gặp lỗi ngoài ý muốn. Bạn vui lòng tải lại trang để tiếp tục thiết kế hoặc xem thiệp cưới.
            </p>
            <button
              type="button"
              onClick={() => {
                try {
                  sessionStorage.removeItem('thiep2t_asset_reload_ts');
                  sessionStorage.removeItem('thiep2t_chunk_reload_ts');
                } catch {
                  // Ignore storage restrictions
                }
                if (typeof window !== 'undefined' && window.caches && typeof window.caches.keys === 'function') {
                  window.caches
                    .keys()
                    .then((names) => Promise.all(names.map((n) => window.caches.delete(n))))
                    .catch(() => undefined)
                    .finally(() => {
                      window.location.reload();
                    });
                  return;
                }
                window.location.reload();
              }}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-[#2C2824] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1a1815]"
            >
              Tải lại trang
            </button>
            {this.state.errorMessage && (
              <p className="mt-4 break-words text-[11px] text-[#9A8F85]">
                {this.state.errorMessage}
              </p>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
