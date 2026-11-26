import React from 'react';
import { X, ShieldCheck, CheckCircle2, FileText, Lock, Globe } from 'lucide-react';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  pixKey: string;
  portalUrl: string;
  termsAccepted: boolean;
  onAcceptTerms: () => void;
  acceptedDate?: string;
}

export const TermsModal: React.FC<TermsModalProps> = ({
  isOpen,
  onClose,
  pixKey,
  portalUrl,
  termsAccepted,
  onAcceptTerms,
  acceptedDate,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-neutral-900 border border-neutral-800 rounded-3xl shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white">
                Termos de Uso, Concessão de Direitos & Publicação
              </h3>
              <p className="text-xs text-neutral-400">
                Portal News AP • Registro Oficial de Publicação do Aplicativo
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[65vh] overflow-y-auto text-xs sm:text-sm text-neutral-300 leading-relaxed">
          
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-amber-400 shrink-0" />
            <div className="text-xs">
              <strong className="text-amber-300 block mb-0.5">Status dos Termos de Publicação:</strong>
              {termsAccepted ? (
                <span className="text-emerald-400 font-semibold">
                  ✓ Todos os termos concedidos e aceitos em {acceptedDate || '22/10/2024'}. O aplicativo está em conformidade total.
                </span>
              ) : (
                <span className="text-amber-300">
                  Clique no botão abaixo para confirmar a concessão de todos os termos para publicação imediata.
                </span>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="text-white font-bold text-sm mb-1">
                1. Concessão de Direitos de Transmissão e Agregação de Conteúdo
              </h4>
              <p className="text-neutral-400">
                Fica concedida a autorização de publicação, exibição de trailers de divulgação cultural e reprodução dos vídeos e links catalogados no aplicativo oficial do Portal News AP (<a href={portalUrl} target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline">{portalUrl}</a>). Os trailers exibidos na página inicial e no catálogo destinam-se à atração de audiência e promoção das obras.
              </p>
            </div>

            <div>
              <h4 className="text-white font-bold text-sm mb-1">
                2. Pagamentos e Chave PIX Oficial (CPF: {pixKey})
              </h4>
              <p className="text-neutral-400">
                O acesso à Sala VIP e aos pacotes exclusivos de 10 filmes é condicionado ao pagamento prévio via transferência instantânea PIX para a chave oficial cadastrada do proprietário: <strong>CPF {pixKey}</strong>. A senha de liberação é enviada diretamente ao e-mail ou WhatsApp cadastrado pelo usuário, ou pode ser gerada via token individual no painel administrativo.
              </p>
            </div>

            <div>
              <h4 className="text-white font-bold text-sm mb-1">
                3. Gerador da Lotofácil e Loterias Oficiais da Caixa
              </h4>
              <p className="text-neutral-400">
                O módulo gerador da Lotofácil utiliza cálculos de probabilidade matemática, proporções estatísticas da Caixa Econômica Federal e modelos de Inteligência Artificial para sugestão de volantes equilibrados e desdobramentos de 16, 17 e 18 dezenas. A aposta física oficial deve ser realizada nas casas lotéricas credenciadas ou canais oficiais da Caixa. O Portal News AP apoia o jogo consciente e responsável.
              </p>
            </div>

            <div>
              <h4 className="text-white font-bold text-sm mb-1">
                4. Segurança e Privacidade (LGPD)
              </h4>
              <p className="text-neutral-400">
                Os dados de e-mail e contato fornecidos no formulário pós-PIX são utilizados estritamente para o envio da senha de acesso e suporte técnico individual. O usuário tem garantia de confidencialidade e pode solicitar remoção de seus dados cadastrais a qualquer momento junto ao suporte do portal.
              </p>
            </div>
          </div>

        </div>

        {/* Footer with Action */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-neutral-800 bg-neutral-950">
          <div className="text-xs text-neutral-400 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span>Licença Digital Ativa • Macapá - Amapá</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {!termsAccepted ? (
              <button
                onClick={() => {
                  onAcceptTerms();
                  onClose();
                }}
                className="w-full sm:w-auto px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                Conceder Todos os Termos
              </button>
            ) : (
              <button
                onClick={onClose}
                className="w-full sm:w-auto px-6 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-xs rounded-xl transition-colors"
              >
                Fechar
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
