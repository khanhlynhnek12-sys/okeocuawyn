import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FDF6F7] p-6 text-center text-[#241B1E] dark:bg-[#130F15] dark:text-[#F5ECF0]">
          <div className="max-w-md rounded-2xl border border-[#EED9DE] bg-white p-6 shadow-lg dark:border-[#392935] dark:bg-[#1E1721]">
            <h1 className="text-lg font-bold text-[#A80D47] dark:text-[#FB7185]">
              Ổ kẹo của Wyn vừa gặp chút trục trặc nhỏ
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#6E5960] dark:text-[#BBA7B0]">
              Đã có sự cố kết nối hoặc dữ liệu không hợp lệ. Vui lòng tải lại trang để tiếp tục nhé.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-[#A80D47] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8E0A3B] dark:bg-[#E11D48]"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
