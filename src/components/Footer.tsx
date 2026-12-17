import React from 'react';
import type { StoreSettings } from '../types/store';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { BrazCellLogo } from './BrazCellLogo';

interface FooterProps {
  settings: StoreSettings;
  onNavigateSection: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  settings,
  onNavigateSection,
}) => {
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Olá, Braz Cell! Vim pelo site e gostaria de atendimento.'
  );
  const instagramClean = settings.instagramHandle.replace(/^@/, '');
  const instagramUrl = `https://www.instagram.com/${instagramClean}/`;

  return (
    <footer className="bg-[#0F131A] text-[#94A3B8] border-t border-[#1E2532]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-[#1E2532]">
          <div>
            <BrazCellLogo variant="dark" size="md" />
            <p className="text-xs sm:text-sm text-[#94A3B8] mt-3 max-w-xs leading-relaxed">
              Venda de celulares, notebooks, computadores, tablets, acessórios e
              assistência técnica especializada em Porto Nacional, TO.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
              Navegação
            </h4>
            <ul className="space-y-2 text-sm">
              {[
                { id: 'inicio', label: 'Início' },
                { id: 'catalogo', label: 'Catálogo de Produtos' },
                { id: 'assistencia', label: 'Assistência Técnica' },
                { id: 'localizacao', label: 'Sobre e Localização' },
              ].map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateSection(item.id);
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
              Contato Direto
            </h4>
            <p className="text-sm text-[#CBD5E1]">{settings.address}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-sm">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white font-semibold hover:text-[#60A5FA] transition-colors"
              >
                WhatsApp {settings.phoneDisplay}
              </a>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#CBD5E1] hover:text-white transition-colors"
              >
                {settings.instagramHandle}
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
          <p>
            © {new Date().getFullYear()} {settings.companyName}. Todos os direitos
            reservados.
          </p>
          <p>Porto Nacional · Tocantins</p>
        </div>
      </div>
    </footer>
  );
};
