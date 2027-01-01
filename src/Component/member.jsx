import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchWithAuth } from '../utils/fetchWithAuth';

const BENEFITS = [
  '10% Off All Records & Merchandise',
  'Exclusive Early Access to Rare Drops',
  'Member-Only Free Shipping on Orders',
];

const MEMBERSHIP_PLAN = {
  badge: 'Official Pass',
  name: 'Classic Vinyl Club',
  price: 149000,
  period: '/ year',
  equivalent: 'Only Rp 12.400 / month',
  summary: [
    { label: 'Duration', value: '12 Months' },
    { label: 'Member Card', value: 'Digital & Physical' },
    { label: 'Renewal', value: 'Cancel Anytime' },
  ],
};

function GoldCheckIcon() {
  return (
    <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#e5b869] via-[#c89d54] to-[#9e742d] text-[#2b1a10] flex items-center justify-center shrink-0 shadow-[0_2px_6px_rgba(43,26,16,0.22)] ring-1 ring-[#f9ebd2]/70">
      <svg
        className="w-3.5 h-3.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </span>
  );
}

export default function Member() {
  const navigate = useNavigate();
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState('');

  const formattedPrice = `Rp ${MEMBERSHIP_PLAN.price.toLocaleString('id-ID')}`;

  const handleJoin = async () => {
    if (!localStorage.getItem('access_token')) {
      navigate('/Login');
      return;
    }

    setJoining(true);
    setJoinError('');
    try {
      const response = await fetchWithAuth('http://localhost:8000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{ item_type: 'membership', quantity: 1 }],
        }),
      });

      if (response.status === 401) {
        navigate('/Login');
        return;
      }
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.order_id) {
        throw new Error(data.message || 'Gagal membuat order membership.');
      }
      navigate(`/Payment/membership/${data.order_id}`);
    } catch (error) {
      setJoinError(error.message || 'Gagal membuat order membership.');
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="w-full min-h-screen p-4 sm:p-6 md:p-10 flex justify-center items-center font-serif">
      <img
        className="fixed inset-0 w-full h-full object-cover -z-20 opacity-65"
        src="/background_payment.webp"
        alt="Background"
      />
      <div className="fixed inset-0 -z-10 bg-[#1e120a]/35 backdrop-blur-[2px]" />

      <div className="w-full max-w-5xl mx-auto">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="member-modal-title"
          className="relative w-full flex flex-col bg-[#f9ebd2] rounded-3xl border-[3px] border-[#c89d54] shadow-[0_24px_60px_rgba(30,18,10,0.55)] overflow-hidden"
        >
          {/* Decorative vinyl-groove corners */}
          <svg
            className="pointer-events-none absolute top-0 left-0 w-36 h-36 md:w-44 md:h-44 text-[#2b1a10] z-0"
            viewBox="0 0 200 200"
            fill="none"
            aria-hidden="true"
          >
            <path d="M0 0 H110 C85 55 45 85 0 100 Z" fill="currentColor" />
            <path
              d="M0 120 C60 105 105 60 125 0"
              stroke="#c89d54"
              strokeWidth="1.5"
              opacity="0.55"
            />
            <path
              d="M0 140 C72 122 125 72 145 0"
              stroke="#c89d54"
              strokeWidth="1.2"
              opacity="0.35"
            />
          </svg>

          <svg
            className="pointer-events-none absolute bottom-0 right-0 w-40 h-40 md:w-48 md:h-48 text-[#2b1a10] z-0"
            viewBox="0 0 200 200"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M200 200 H95 C120 145 155 115 200 100 Z"
              fill="currentColor"
            />
            <path
              d="M200 80 C140 95 95 140 75 200"
              stroke="#c89d54"
              strokeWidth="1.5"
              opacity="0.55"
            />
            <path
              d="M200 60 C128 78 75 128 55 200"
              stroke="#c89d54"
              strokeWidth="1.2"
              opacity="0.35"
            />
          </svg>

          {/* Close button pinned to top-right corner */}
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Close modal"
            title="Close"
            className="absolute top-4 right-4 md:top-6 md:right-6 z-20 w-10 h-10 md:w-11 md:h-11 rounded-full bg-[#2b1a10] text-[#f9ebd2] border border-[#c89d54]/60 flex items-center justify-center shadow-md hover:bg-[#42291a] hover:scale-105 active:scale-95 transition cursor-pointer"
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>

          {/* Header */}
          <header className="relative z-10 w-full text-center text-[#2b1a10] px-14 md:px-20 pt-7 md:pt-8 pb-4">
            <p className="font-cinzel text-[11px] md:text-xs tracking-[0.28em] uppercase text-[#9e742d] font-semibold mb-1">
              ✦ Classic Vinyl Store ✦
            </p>
            <h1
              id="member-modal-title"
              className="font-cinzel text-3xl md:text-4xl font-bold tracking-wide text-[#2b1a10]"
            >
              Become a Member
            </h1>
            <p className="mt-1 text-sm md:text-base text-[#5a3d28] italic">
              Join the Club and Spin the Finest Vinyl
            </p>
            <div className="mx-auto mt-3.5 flex items-center justify-center gap-3 max-w-xs">
              <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#c89d54]" />
              <span className="text-[#c89d54] text-xs leading-none">◆</span>
              <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#c89d54]" />
            </div>
          </header>

          {/* Body: Equal-height Left & Right Columns */}
          <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch px-6 sm:px-8 md:px-10 pb-7 md:pb-9">
            {/* Left Column: Card + Border-separated Benefits */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-4">
              <div className="group rounded-2xl border-2 border-[#c89d54] bg-[#fffdf9] p-1.5 shadow-[0_10px_24px_rgba(43,26,16,0.16)] overflow-hidden">
                <div className="rounded-xl overflow-hidden aspect-[16/9] border border-[#c89d54]/40 bg-[#f9ebd2]">
                  <img
                    src="/Certificate.jpeg"
                    alt="Classic Vinyl Club Official Membership Card"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                </div>
              </div>

              <section
                aria-labelledby="benefits-heading"
                className="flex-1 flex flex-col justify-center rounded-2xl bg-transparent border border-[#c89d54]/70 px-5 py-4"
              >
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#c89d54]/40">
                  <h2
                    id="benefits-heading"
                    className="font-cinzel text-sm md:text-base font-bold tracking-wide text-[#2b1a10]"
                  >
                    Benefits You&apos;ll Get
                  </h2>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#9e742d] font-semibold">
                    3 Perks
                  </span>
                </div>

                <ul className="space-y-2.5 text-sm">
                  {BENEFITS.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-center gap-3 text-[#2b1a10]"
                    >
                      <GoldCheckIcon />
                      <span className="font-medium leading-snug">
                        {benefit}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Right Column: Cream/Gold Plan Card Matching Left Height */}
            <aside className="lg:col-span-5 flex">
              <div className="w-full flex flex-col justify-between rounded-2xl bg-[#fffdf9]/75 text-[#2b1a10] border border-[#c89d54]/75 shadow-[0_10px_24px_rgba(43,26,16,0.12)] p-5 md:p-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#c89d54]/70 bg-[#f9ebd2] px-3 py-1 text-[11px] font-cinzel tracking-[0.2em] uppercase text-[#5a3d28] font-semibold">
                    <span className="text-[#9e742d]">✦</span>
                    <span>{MEMBERSHIP_PLAN.badge}</span>
                  </div>

                  <h2 className="mt-3 font-cinzel text-xl md:text-2xl font-bold tracking-wide text-[#2b1a10]">
                    {MEMBERSHIP_PLAN.name}
                  </h2>
                  <p className="mt-1 text-xs md:text-sm text-[#5a3d28]">
                    Unlock every vinyl collector perk with one annual pass.
                  </p>

                  {/* Price block */}
                  <div className="mt-4 rounded-xl bg-transparent border border-[#c89d54]/70 px-4 py-3.5">
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                      <span className="font-cinzel text-2xl md:text-3xl font-bold text-[#2b1a10] tracking-tight">
                        {formattedPrice}
                      </span>
                      <span className="text-xs md:text-sm text-[#5a3d28]">
                        {MEMBERSHIP_PLAN.period}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#7c5823]">
                      {MEMBERSHIP_PLAN.equivalent}
                    </p>
                  </div>

                  {/* Summary list */}
                  <dl className="mt-4 divide-y divide-[#c89d54]/35 border-t border-b border-[#c89d54]/35">
                    {MEMBERSHIP_PLAN.summary.map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center justify-between py-2 text-xs md:text-sm gap-4"
                      >
                        <dt className="text-[#5a3d28]">{item.label}</dt>
                        <dd className="font-semibold text-[#2b1a10] text-right">
                          {item.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {/* Brown CTA button */}
                <div className="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleJoin}
                    disabled={joining}
                    className="w-full py-3 px-6 rounded-full bg-[#2b1a10] text-[#f9ebd2] border border-[#c89d54]/80 font-cinzel font-bold text-sm md:text-base tracking-[0.16em] uppercase shadow-[0_2px_6px_rgba(43,26,16,0.16)] hover:bg-[#3e2618] disabled:opacity-60 active:scale-[0.99] transition cursor-pointer"
                  >
                    {joining ? 'Creating Order...' : 'Join Now'}
                  </button>

                  {joinError ? (
                    <p
                      role="alert"
                      className="text-center text-xs text-[#8b2f20] bg-[#fffdf9] border border-[#c89d54]/70 rounded-lg px-3 py-1.5"
                    >
                      {joinError}
                    </p>
                  ) : (
                    <p className="text-center text-[11px] text-[#6d4d35] tracking-wide">
                      Official Classic Vinyl Store Club Pass
                    </p>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
