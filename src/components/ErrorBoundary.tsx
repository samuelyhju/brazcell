import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Erro inesperado ao carregar a aplicação.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Application ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F8FA] text-[#0F172A] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E2E7F0] rounded-xl p-8">
            <h1 className="font-display text-2xl font-bold text-[#0F172A] mb-3">
              Não foi possível carregar esta página
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed mb-6">
              Ocorreu uma falha de comunicação ou permissão ao processar os dados.
              Tente recarregar a página ou voltar para a loja principal.
            </p>
            <div className="bg-[#F8FAFC] border border-[#E2E7F0] rounded-lg p-3 mb-6 text-xs font-mono-num text-[#64748B] break-words">
              {this.state.message}
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#1E54D7] hover:bg-[#1642B0] text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
