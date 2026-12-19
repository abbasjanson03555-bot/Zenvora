import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  MessageCircle,
  Send,
  Stethoscope,
  UserCheck,
  X,
} from 'lucide-react';
import { WHATSAPP_URL } from '../lib/data';
import type { AnimalProfile, ConsultUrgency, Language } from '../lib/types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  needsHuman?: boolean;
  urgency?: ConsultUrgency;
  handoffReason?: string;
  suggestedAction?: string;
}

export interface AiHandoffPayload {
  summary: string;
  urgency: ConsultUrgency;
  animalName?: string;
  species?: string;
}

interface AiVetChatProps {
  language: Language;
  animals?: AnimalProfile[];
  mode: 'embedded' | 'floating';
  onEscalateToHuman: (payload: AiHandoffPayload) => void;
  onOpenEmergency?: () => void;
}

const STARTER_PROMPTS: Record<Language, string[]> = {
  en: [
    'What should I feed a 2-month-old puppy?',
    'How to protect cows from summer heat stress?',
    'When is deworming needed for goats?',
    'My cat is not eating since yesterday',
  ],
  ur: [
    'چھوٹے پپی یا بلی کو کیا کھلائیں؟',
    'گرمی میں گائے بھینس کا خیال کیسے رکھیں؟',
    'بکریوں کی ڈی ورمنگ کب کروائیں؟',
    'میری بلی کل سے کھانا نہیں کھا رہی',
  ],
  ar: [
    'ماذا أطعم جرو عمره شهرين؟',
    'كيف أحمي الأبقار من حرارة الصيف؟',
    'متى أحتاج إلى تجريع الماعز؟',
    'قطتي لا تأكل منذ الأمس',
  ],
  es: [
    '¿Qué darle de comer a un cachorro?',
    '¿Cómo evitar el estrés por calor en vacas?',
    '¿Cada cuánto desparasitar cabras?',
    'Mi gato no come desde ayer',
  ],
  fr: [
    'Que donner à un chiot de 2 mois ?',
    'Protéger les vaches de la chaleur ?',
    'Quand vermifuger les chèvres ?',
    'Mon chat ne mange plus depuis hier',
  ],
  hi: [
    '2 महीने के पिल्ले को क्या खिलाएँ?',
    'गर्मी में गाय-भैंस की देखभाल कैसे करें?',
    'बकरियों की डीवर्मिंग कब करें?',
    'मेरी बिल्ली कल से खाना नहीं खा रही',
  ],
};

const WELCOME_MSG: Record<Language, string> = {
  en: 'Hi! I am Zenvora AI — your first-step vet care assistant. Ask me about feeding, vaccines, seasonal care, or mild symptoms. If anything looks serious or needs a prescription, I will connect you straight to a licensed human vet.',
  ur: 'السلام علیکم! میں زینوورا AI ہوں — آپ کا پہلا ویٹ اسسٹنٹ۔ خوراک، ویکسین، گرمی یا عام دیکھ بھال کے بارے میں پوچھیں۔ اگر کوئی سنجیدہ مسئلہ یا دوا کا سوال ہوا تو میں فوراً آپ کو لائسنس یافتہ ڈاکٹر سے جوڑ دوں گا۔',
  ar: 'مرحباً! أنا مساعد زينفورا الذكي. اسألني عن التغذية أو اللقاحات أو العناية اليومية، وإذا كانت الحالة خطيرة أو تحتاج لوصفة سأحولك فوراً لطبيب بيطري مرخص.',
  es: '¡Hola! Soy Zenvora AI. Pregúntame sobre alimentación, vacunas o cuidados básicos. Si algo parece serio, te paso directo con un veterinario humano.',
  fr: 'Bonjour ! Je suis Zenvora AI. Posez-moi vos questions simples sur les soins, vaccins ou l’alimentation. Pour tout cas sérieux, je vous oriente vers un vétérinaire diplômé.',
  hi: 'नमस्ते! मैं ज़ेनवोरा AI हूँ। भोजन, टीकाकरण या सामान्य देखभाल पूछें। यदि कोई गंभीर समस्या होगी तो मैं आपको तुरंत लाइसेंस प्राप्त डॉक्टर से जोड़ दूँगा।',
};

export const AiVetChat: React.FC<AiVetChatProps> = ({
  language,
  animals = [],
  mode,
  onEscalateToHuman,
  onOpenEmergency,
}) => {
  const [open, setOpen] = useState(mode === 'embedded');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: WELCOME_MSG[language],
      needsHuman: false,
      urgency: 'routine',
    },
  ]);
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>('');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome'
        ? [{ ...prev[0], text: WELCOME_MSG[language] }]
        : prev
    );
  }, [language]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending, open]);

  const selectedAnimal = animals.find((a) => a.id === selectedAnimalId);

  const sendMessage = async (textOverride?: string) => {
    const clean = (textOverride ?? input).trim();
    if (!clean || sending) return;
    setError('');
    setInput('');

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setSending(true);

    try {
      const response = await fetch('/api/ai/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          language,
          animalContext: selectedAnimal
            ? `${selectedAnimal.name} (${selectedAnimal.species}, ${selectedAnimal.breed || 'mixed'}, ${selectedAnimal.ageLabel || 'age unknown'}, ${selectedAnimal.weightKg}kg)`
            : '',
          history: nextHistory
            .filter((m) => m.id !== 'welcome')
            .slice(-8)
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = (await response.json()) as {
        reply?: string;
        needsHuman?: boolean;
        urgency?: ConsultUrgency;
        handoffReason?: string;
        suggestedAction?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        setError(
          data.error ||
            'Could not reach Zenvora AI right now. You can escalate directly to a human vet below.'
        );
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || '',
          needsHuman: Boolean(data.needsHuman),
          urgency: data.urgency || 'routine',
          handoffReason: data.handoffReason || '',
          suggestedAction: data.suggestedAction || '',
        },
      ]);
    } catch {
      setError('Network issue while reaching Zenvora AI. Please try again or contact a human vet.');
    } finally {
      setSending(false);
    }
  };

  const buildHandoffPayload = (msg?: ChatMessage): AiHandoffPayload => {
    const userSummary = messages
      .filter((m) => m.role === 'user')
      .slice(-3)
      .map((m) => m.text)
      .join(' | ');
    const reason = msg?.handoffReason ? `\n\nAI triage note: ${msg.handoffReason}` : '';
    return {
      summary: `${userSummary || 'Need advice from a licensed human veterinarian.'}${reason}`,
      urgency: msg?.urgency || 'urgent',
      animalName: selectedAnimal?.name,
      species: selectedAnimal?.species,
    };
  };

  const chatBody = (
    <div className={`flex flex-col ${mode === 'embedded' ? 'h-[620px]' : 'h-[480px]'} bg-white`}>
      {/* Header */}
      <div className="px-5 py-4 bg-[#23271d] text-white flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-full bg-[#6f8c30] flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-sm font-semibold truncate">Zenvora AI First-Step Care</p>
            <p className="text-[11px] text-[#c3c8b4] truncate">
              Answers basics fast · escalates serious cases to a human vet
            </p>
          </div>
        </div>
        {mode === 'floating' && (
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close AI chat"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#c3c8b4] hover:bg-white/10 hover:text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Optional Animal Context Picker */}
      {animals.length > 0 && (
        <div className="px-4 py-2.5 bg-[#f4f3ec] border-b border-[#22251d]/10 flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-medium text-[#585d4f] whitespace-nowrap">
            Asking about:
          </span>
          <select
            value={selectedAnimalId}
            onChange={(e) => setSelectedAnimalId(e.target.value)}
            className="flex-1 min-w-0 px-3 py-1 rounded-full bg-white border border-[#22251d]/10 text-xs text-[#22251d]"
          >
            <option value="">General pet / farm question</option>
            {animals.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.species})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f9f8f3]">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-[#6f8c30] text-white'
                  : 'bg-white border border-[#22251d]/10 text-[#22251d]'
              }`}
            >
              <p className="whitespace-pre-wrap">{m.text}</p>
              {m.suggestedAction && (
                <p className="mt-2 pt-2 border-t border-[#22251d]/8 text-xs text-[#4b5e21] font-medium">
                  Next step: {m.suggestedAction}
                </p>
              )}
            </div>

            {m.role === 'assistant' && m.needsHuman && (
              <div
                className={`mt-2 max-w-[92%] rounded-2xl p-3.5 border text-xs space-y-2.5 ${
                  m.urgency === 'emergency'
                    ? 'bg-red-50 border-red-200 text-red-900'
                    : 'bg-[#dfe5cf] border-[#6f8c30]/35 text-[#22251d]'
                }`}
              >
                <div className="flex items-start gap-2">
                  {m.urgency === 'emergency' ? (
                    <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                  ) : (
                    <Stethoscope className="w-4 h-4 text-[#4c6120] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-semibold">
                      {m.urgency === 'emergency'
                        ? 'Urgent: Licensed vet / clinic attention needed now'
                        : 'Recommended: Talk to a licensed human vet'}
                    </p>
                    {m.handoffReason && <p className="mt-0.5 opacity-90">{m.handoffReason}</p>}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onEscalateToHuman(buildHandoffPayload(m));
                      if (mode === 'floating') setOpen(false);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium ${
                      m.urgency === 'emergency'
                        ? 'bg-red-700 text-white hover:bg-red-800'
                        : 'bg-[#22251d] text-white hover:bg-[#383d30]'
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    Connect to human vet
                  </button>
                  {m.urgency === 'emergency' && onOpenEmergency && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenEmergency();
                        if (mode === 'floating') setOpen(false);
                      }}
                      className="px-3.5 py-2 rounded-full bg-white border border-red-200 text-red-800 text-xs font-medium"
                    >
                      Find nearby clinic
                    </button>
                  )}
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#22251d]/15 text-[#22251d] text-xs font-medium"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#6f8c30]" />
                    WhatsApp
                  </a>
                </div>
              </div>
            )}
          </div>
        ))}

        {sending && (
          <div className="flex justify-start">
            <div className="bg-white border border-[#22251d]/10 rounded-2xl px-4 py-2.5 text-xs text-[#585d4f]">
              Zenvora AI is thinking...
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800 space-y-2">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => {
                onEscalateToHuman(buildHandoffPayload());
                if (mode === 'floating') setOpen(false);
              }}
              className="font-semibold underline underline-offset-2"
            >
              Talk to a human vet instead
            </button>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Starter prompts (shown on fresh chat) */}
      {messages.length <= 2 && (
        <div className="px-4 py-2.5 bg-white border-t border-[#22251d]/8 flex flex-wrap gap-1.5 shrink-0">
          {STARTER_PROMPTS[language].map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void sendMessage(prompt)}
              className="px-3 py-1 rounded-full bg-[#f4f3ec] hover:bg-[#dfe5cf] text-[11px] font-medium text-[#2c341f] transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input + Always-Available Human Escalation */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage();
        }}
        className="p-3 bg-white border-t border-[#22251d]/10 space-y-2 shrink-0"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a pet or farm care question..."
            className="flex-1 px-4 py-2.5 rounded-full bg-[#f4f3ec] border border-[#22251d]/10 text-xs text-[#22251d] focus:outline-none focus:border-[#6f8c30]"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            aria-label="Send message"
            className="w-10 h-10 rounded-full bg-[#6f8c30] text-white flex items-center justify-center hover:bg-[#5a7325] disabled:opacity-50 shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center justify-between px-1 text-[11px] text-[#585d4f]">
          <span>AI handles basics first · not a substitute for an exam</span>
          <button
            type="button"
            onClick={() => {
              onEscalateToHuman(buildHandoffPayload());
              if (mode === 'floating') setOpen(false);
            }}
            className="font-semibold text-[#6f8c30] hover:underline whitespace-nowrap"
          >
            Need a human vet?
          </button>
        </div>
      </form>
    </div>
  );

  if (mode === 'embedded') {
    return (
      <div className="rounded-3xl overflow-hidden border border-[#22251d]/10 shadow-xs">
        {chatBody}
      </div>
    );
  }

  return (
    <div className="no-print fixed bottom-5 right-5 z-40">
      {open ? (
        <div className="w-[calc(100vw-2.5rem)] sm:w-[390px] rounded-3xl overflow-hidden border border-[#22251d]/15 shadow-2xl">
          {chatBody}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-[#23271d] text-white text-xs font-semibold shadow-lg hover:bg-[#343a2b] transition-colors"
        >
          <Bot className="w-4 h-4 text-[#a9c861]" />
          Ask AI Vet First
        </button>
      )}
    </div>
  );
};
