import React from 'react';
import { Film, Crown, Sparkles, Globe, Heart, Shield, Package, FileCheck } from 'lucide-react';

interface FooterProps {
  portalUrl: string;
  pixKey: string;
  onOpenAdmin: () => void;
  onOpenVip: () => void;
  onOpenLotofacil: () => void;
  onOpenPackages: () => void;
  onOpenTerms: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  portalUrl,
  pixKey,
  onOpenAdmin,
  onOpenVip,
  onOpenLotofacil,
  onOpenPackages,
  onOpenTerms,
}) => {
  return (
    <footer className="mt-20 border-t border-neutral-800 bg-neutral-950 text-neutral-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Col */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-500 flex items-center justify-center text-black font-black">
                <Film className="w-4 h-4" />
              </div>
              <span className="text-lg font-black text-white tracking-tight">
                PORTAL NEWS AP
              </span>
            </div>
            <p className="text-xs text-neutral-400 max-w-sm leading-relaxed">
              O seu portal de entretenimento, notícias e loterias. Filmes, trailers oficiais, transmissões exclusivas na Sala VIP, pacotes organizados de 10 filmes e o gerador matemático inteligente da Lotofácil com Inteligência Artificial.
            </p>
            <div className="flex items-center gap-2 text-xs text-neutral-400 pt-2">
              <span className="text-amber-400 font-mono font-bold">Chave PIX (CPF): {pixKey}</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Navegação
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={onOpenVip} className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5 text-amber-500" />
                  Sala VIP & Pagamento PIX
                </button>
              </li>
              <li>
                <button onClick={onOpenPackages} className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-amber-400" />
                  Pacotes de 10 Filmes
                </button>
              </li>
              <li>
                <button onClick={onOpenLotofacil} className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  Gerador Lotofácil VIP (IA)
                </button>
              </li>
              <li>
                <a
                  href={portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-amber-400 transition-colors flex items-center gap-1.5"
                >
                  <Globe className="w-3.5 h-3.5" />
                  www.portalnews-ap.com.br
                </a>
              </li>
              <li>
                <button onClick={onOpenAdmin} className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-neutral-500" />
                  Painel do Dono
                </button>
              </li>
            </ul>
          </div>

          {/* Legal / Notice */}
          <div className="space-y-3 text-xs">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Aviso & Concessão Legal
            </h4>
            <p className="text-[11px] text-neutral-500 leading-relaxed">
              Todos os termos de uso, licença de publicação e transmissão foram concedidos pelo desenvolvedor e proprietário da plataforma. A Lotofácil é uma modalidade oficial da Caixa Econômica Federal.
            </p>
            <button
              onClick={onOpenTerms}
              className="text-amber-400 hover:underline flex items-center gap-1 text-[11px] font-semibold"
            >
              <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
              Ver Termos de Publicação Concedidos
            </button>
            <div className="text-[11px] text-neutral-400">
              Macapá • Amapá • Brasil
            </div>
          </div>

        </div>

        <div className="pt-8 border-t border-neutral-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} Portal News AP. Todos os direitos reservados e termos concedidos.</p>
          <p className="flex items-center gap-1">
            Conectado diretamente com <a href={portalUrl} target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline">portalnews-ap.com.br</a>
          </p>
        </div>

      </div>
    </footer>
  );
};
