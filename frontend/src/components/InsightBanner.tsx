import { useEffect, useState } from 'react';

export interface InsightPayload {
  agent: string;
  title: string;
  summary: string;
  risk_level: string;
  insights: string[];
  precautions: string[];
  action_items: string[];
  generated_at?: string;
}

interface InsightBannerProps {
  endpoint: string;
  title: string;
  description?: string;
}

const API_BASE = import.meta.env.VITE_BACKEND_URL ?? 'http://localhost:8000';

const riskStyles: Record<string, string> = {
  Low: 'bg-green-100 text-green-800 border border-green-200',
  Moderate: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
  High: 'bg-orange-100 text-orange-800 border border-orange-200',
  Critical: 'bg-red-100 text-red-800 border border-red-200',
};

export function InsightBanner({ endpoint, title, description }: InsightBannerProps) {
  const [insight, setInsight] = useState<InsightPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    fetch(`${API_BASE}${endpoint}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load insights');
        return res.json();
      })
      .then((data) => {
        if (!isMounted) return;
        setInsight(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err.message);
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [endpoint]);

  const badgeClass = riskStyles[insight?.risk_level ?? 'Low'] ?? riskStyles.Low;

  return (
    <section className="mb-8">
      <div className="bg-white border border-titanium rounded-2xl shadow-sm p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-neutral-black opacity-60 font-helvetica">
              {insight?.agent || 'AI Insight Agent'}
            </p>
            <h2 className="font-playfair text-2xl text-neutral-black">{title}</h2>
            {description && (
              <p className="text-sm text-neutral-black opacity-70 font-helvetica mt-1">{description}</p>
            )}
            {insight?.generated_at && (
              <p className="text-xs text-neutral-black opacity-50 font-helvetica mt-1">
                Last generated {new Date(insight.generated_at).toLocaleString()}
              </p>
            )}
          </div>
          <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold ${badgeClass}`}>
            Risk: {insight?.risk_level || 'Loading'}
          </span>
        </div>

        {loading ? (
          <p className="text-sm text-gray-500">Generating insight...</p>
        ) : error ? (
          <p className="text-sm text-red-500">{error}</p>
        ) : insight ? (
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <h3 className="font-coolvetica text-neutral-black text-lg mb-2">{insight.title}</h3>
              <p className="text-sm text-neutral-black/80 font-helvetica leading-relaxed mb-4">{insight.summary}</p>
              <div className="grid gap-3 md:grid-cols-2">
                <InsightList heading="Signals" items={insight.insights} accent="border-l-4 border-bright-blue" />
                <InsightList heading="Precautions" items={insight.precautions} accent="border-l-4 border-neon-orange" />
              </div>
            </div>
            <div className="bg-soft-gray rounded-xl p-4 border border-titanium">
              <p className="text-xs uppercase font-semibold text-neutral-black/70 mb-2">Action items</p>
              <ul className="space-y-2 text-sm text-neutral-black/80 font-helvetica">
                {insight.action_items?.map((item, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-neon-orange">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

interface InsightListProps {
  heading: string;
  items: string[];
  accent: string;
}

function InsightList({ heading, items, accent }: InsightListProps) {
  if (!items?.length) return null;
  return (
    <div className={`bg-white border border-titanium rounded-xl p-4 ${accent}`}>
      <p className="text-xs uppercase font-semibold text-neutral-black/60 mb-2">{heading}</p>
      <ul className="space-y-1 text-sm text-neutral-black/80 font-helvetica">
        {items.map((item, idx) => (
          <li key={idx} className="flex gap-2">
            <span className="text-bright-blue">•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
