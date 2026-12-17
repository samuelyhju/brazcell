import React, { useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  MessageCircle,
  Smartphone,
  Truck,
  Wrench,
} from 'lucide-react';
import type { StoreSettings } from '../types/store';
import {
  buildAssistanceWhatsAppMessage,
  buildWhatsAppUrl,
} from '../utils/whatsapp';

interface AssistanceSectionProps {
  settings: StoreSettings;
}

export const AssistanceSection: React.FC<AssistanceSectionProps> = ({
  settings,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [deviceType, setDeviceType] = useState('Celular');
  const [brandModel, setBrandModel] = useState('');
  const [pickupMode, setPickupMode] = useState('Levar na loja');
  const [issueDescription, setIssueDescription] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [generatedUrl, setGeneratedUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (customerName.trim().length < 2) {
      setErrorMsg('Por favor, informe seu nome.');
      return;
    }
    if (brandModel.trim().length < 2) {
      setErrorMsg('Informe a marca e o modelo do aparelho.');
      return;
    }
    if (issueDescription.trim().length < 5) {
      setErrorMsg('Descreva brevemente o problema do aparelho.');
      return;
    }

    const message = buildAssistanceWhatsAppMessage({
      customerName,
      deviceType,
      brandModel,
      pickupMode,
      issueDescription,
    });

    const url = buildWhatsAppUrl(settings.whatsappNumber, message);
    setGeneratedUrl(url);

    // Safe anchor click (avoids window.open inside iframe sandboxes)
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const services = [
    {
      icon: Smartphone,
      title: 'Celulares e Tablets',
      desc: 'Troca de tela, vidro, bateria, conector de carga, câmeras, microfone e desoxidação.',
    },
    {
      icon: Cpu,
      title: 'Notebooks e Computadores',
      desc: 'Formatação, upgrade de SSD e memória RAM, limpeza térmica, reparo de carcaça e fonte.',
    },
    {
      icon: Wrench,
      title: 'Diagnóstico em Bancada',
      desc: 'Avaliação técnica transparente antes de qualquer serviço, com peças de alta durabilidade.',
    },
    {
      icon: Truck,
      title: 'Leva e Traz',
      desc: `Buscamos e entregamos seu aparelho em Porto Nacional (${settings.pickupHours}).`,
    },
  ];

  return (
    <section
      id="assistencia"
      className="py-16 lg:py-20 bg-white border-t border-b border-[#E2E7F0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Assistance Overview */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1E54D7] mb-2">
              Assistência Técnica Especializada
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] text-balance mb-4">
              Conserto ágil e garantia de bancada
            </h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed mb-8">
              Conte com técnico especializado para smartphones, tablets, notebooks e
              computadores. Preencha os dados ao lado e envie seu pré-diagnóstico
              direto para o WhatsApp da nossa bancada.
            </p>

            <div className="space-y-5">
              {services.map((srv) => {
                const Icon = srv.icon;
                return (
                  <div
                    key={srv.title}
                    className="flex items-start gap-3.5 pb-5 border-b border-[#F1F5F9] last:border-b-0 last:pb-0"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#EFF4FF] text-[#1E54D7] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#0F172A]">
                        {srv.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#475569] mt-0.5 leading-relaxed">
                        {srv.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Structured WhatsApp Repair Form */}
          <div className="lg:col-span-7 bg-[#F7F8FA] border border-[#E2E7F0] rounded-xl p-6 sm:p-8">
            <h3 className="font-display text-xl font-bold text-[#0F172A] mb-1">
              Solicitar orçamento técnico
            </h3>
            <p className="text-sm text-[#475569] mb-6">
              A mensagem vai formatada com os dados do aparelho para agilizar seu
              atendimento.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="assist-name"
                    className="block text-xs font-semibold text-[#334155] mb-1.5"
                  >
                    Seu nome completo
                  </label>
                  <input
                    id="assist-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ex: Maria Clara Silva"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E2E7F0] rounded-lg text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1E54D7]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="assist-device-type"
                    className="block text-xs font-semibold text-[#334155] mb-1.5"
                  >
                    Tipo de aparelho
                  </label>
                  <select
                    id="assist-device-type"
                    value={deviceType}
                    onChange={(e) => setDeviceType(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E2E7F0] rounded-lg text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1E54D7]"
                  >
                    <option value="Celular">Celular</option>
                    <option value="Notebook">Notebook</option>
                    <option value="PC / Desktop">PC / Desktop</option>
                    <option value="Tablet">Tablet</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="assist-brand-model"
                    className="block text-xs font-semibold text-[#334155] mb-1.5"
                  >
                    Marca e modelo
                  </label>
                  <input
                    id="assist-brand-model"
                    type="text"
                    required
                    value={brandModel}
                    onChange={(e) => setBrandModel(e.target.value)}
                    placeholder="Ex: iPhone 13 / Dell Inspiron 15"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E2E7F0] rounded-lg text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1E54D7]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="assist-pickup"
                    className="block text-xs font-semibold text-[#334155] mb-1.5"
                  >
                    Modalidade de atendimento
                  </label>
                  <select
                    id="assist-pickup"
                    value={pickupMode}
                    onChange={(e) => setPickupMode(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E2E7F0] rounded-lg text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1E54D7]"
                  >
                    <option value="Levar na loja">Vou levar na loja</option>
                    <option value="Solicitar coleta (Leva e Traz)">
                      Solicitar coleta (Buscamos seu aparelho)
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="assist-issue"
                  className="block text-xs font-semibold text-[#334155] mb-1.5"
                >
                  Descrição do defeito ou serviço desejado
                </label>
                <textarea
                  id="assist-issue"
                  rows={4}
                  required
                  value={issueDescription}
                  onChange={(e) => setIssueDescription(e.target.value)}
                  placeholder="Ex: Tela trincada após queda, touch falhando no canto direito / Notebook não liga..."
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E2E7F0] rounded-lg text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1E54D7]"
                />
              </div>

              {errorMsg && (
                <p className="text-xs font-semibold text-[#B91C1C]">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Enviar para WhatsApp da Assistência</span>
              </button>

              {generatedUrl && (
                <div className="p-3.5 bg-[#ECFDF5] border border-[#BBF7D0] rounded-lg flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-[#166534]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Mensagem pronta para envio no WhatsApp.</span>
                  </span>
                  <a
                    href={generatedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-[#15803D] underline whitespace-nowrap shrink-0"
                  >
                    Abrir WhatsApp
                  </a>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
