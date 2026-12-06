"use client";

import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowUpRight } from 'lucide-react';
import GithubIcon from '@/components/GithubIcon';
import PageHero from '@/components/PageHero';
import { Section } from '@/components/Section';
import { Button } from '@/components/ui/button';
import { DISCORD_URL, GITHUB_REPO_URL } from '@/lib/seo';
import { tx } from '@/lib/tx';

/* Same invite as the footer and the community section. */

/* Square bordered fields on the card surface. `user-invalid` only fires once
   the visitor has interacted with a field, so an untouched form stays calm. */
const fieldClassName =
  'w-full border border-input bg-card px-4 font-sans text-[15px] text-foreground placeholder:text-muted-foreground outline-ring focus-visible:outline-2 focus-visible:-outline-offset-1 user-invalid:border-destructive';

const labelClassName = 'font-sans text-sm font-medium text-foreground';

function DiscordIcon({ className }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

function CellLabel({ children }) {
  return (
    <p className="cap flex items-center gap-2.5 text-muted-foreground">
      <span aria-hidden="true" className="marker" />
      {children}
    </p>
  );
}

export default function Contact() {
  const t = useTranslations('contact');
  const contentRef = useRef(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lockedHeight, setLockedHeight] = useState(null);

  const errorText = tx(
    t,
    'errorHelp',
    "Your message didn't send. Check your connection and try again. If it keeps failing, open a GitHub issue instead."
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.target);
    const accessKey = '5f8ad34e-532c-4372-b840-f93bc9ff89a0';

    if (!accessKey) {
      setError(errorText);
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          access_key: accessKey,
          name: formData.get('name'),
          email: formData.get('email'),
          message: formData.get('message'),
          _captcha: false,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        if (contentRef.current) {
          setLockedHeight(contentRef.current.offsetHeight);
        }
        setSubmitted(true);
        e.target.reset();
      } else {
        setError(errorText);
      }
    } catch {
      setError(errorText);
    } finally {
      setLoading(false);
    }
  };

  const channels = [
    {
      key: 'github',
      href: `${GITHUB_REPO_URL}/issues`,
      icon: <GithubIcon className="shrink-0" size={16} />,
      title: tx(t, 'otherWays.github.title', 'GitHub issues'),
      body: tx(
        t,
        'otherWays.github.body',
        'Report a bug or ask for a feature. Search the open issues first, someone may have asked already.'
      ),
    },
    {
      key: 'discord',
      href: DISCORD_URL,
      icon: <DiscordIcon className="size-4" />,
      title: tx(t, 'otherWays.discord.title', 'Discord'),
      body: tx(
        t,
        'otherWays.discord.body',
        'Ask a quick question or chat with other people who use DashBeam.'
      ),
    },
  ];

  return (
    <>
      <PageHero lead={t('subtitle')} title={t('title')} />

      <Section>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-0">
          <div
            ref={contentRef}
            className="lg:pr-12"
            style={submitted && lockedHeight ? { minHeight: lockedHeight } : undefined}
          >
            <CellLabel>{tx(t, 'formLabel', 'Send a message')}</CellLabel>

            {submitted ? (
              <div
                className="mt-6 flex flex-col items-start gap-3 border border-border bg-muted p-6 md:p-8"
                role="status"
              >
                <p className="flex items-center gap-2.5 font-sans text-lg font-medium tracking-[-0.02em] text-foreground md:text-xl">
                  <span aria-hidden="true" className="marker" />
                  {tx(t, 'sentTitle', 'Message sent.')}
                </p>
                <p className="max-w-[52ch] font-sans text-[15px] leading-relaxed text-muted-foreground">
                  {tx(t, 'sentBody', "We'll reply to the email you gave.")}
                </p>
                <Button
                  className="mt-3"
                  onClick={() => {
                    setSubmitted(false);
                    setLockedHeight(null);
                  }}
                  size="cta"
                  variant="outline"
                >
                  {tx(t, 'sendAnother', 'Write another message')}
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <label className={labelClassName} htmlFor="name">
                      {tx(t, 'nameLabel', 'Name')}
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      autoComplete="name"
                      placeholder={t('name')}
                      required
                      className={`${fieldClassName} h-12`}
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className={labelClassName} htmlFor="email">
                      {tx(t, 'emailLabel', 'Email')}
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      autoComplete="email"
                      placeholder={t('email')}
                      required
                      className={`${fieldClassName} h-12`}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className={labelClassName} htmlFor="message">
                    {tx(t, 'messageLabel', 'Message')}
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={6}
                    placeholder={t('message')}
                    required
                    className={`${fieldClassName} min-h-[180px] resize-y py-3 leading-relaxed`}
                  />
                </div>

                {error && (
                  <p
                    className="flex items-start gap-2.5 border border-destructive/40 bg-destructive/5 px-4 py-3 font-sans text-sm leading-relaxed text-foreground"
                    role="alert"
                  >
                    <span aria-hidden="true" className="mt-[5px] size-[7px] shrink-0 bg-destructive" />
                    {error}
                  </p>
                )}

                <div>
                  <Button
                    className="w-full sm:w-auto"
                    disabled={loading}
                    size="cta"
                    type="submit"
                  >
                    {loading ? t('submitting') : t('submit')}
                  </Button>
                </div>
              </form>
            )}
          </div>

          <aside className="border-t border-border pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
            <CellLabel>{tx(t, 'otherWays.title', 'Other ways to reach us')}</CellLabel>
            <ul className="mt-6 flex flex-col">
              {channels.map((channel) => (
                <li className="border-t border-border py-5 first:border-t-0 first:pt-0" key={channel.key}>
                  <a
                    className="group flex flex-col gap-2 outline-ring focus-visible:outline-2 focus-visible:outline-offset-4"
                    href={channel.href}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <span className="flex items-center gap-2.5 font-sans text-lg font-medium tracking-[-0.02em] text-foreground">
                      {channel.icon}
                      <span className="underline decoration-transparent underline-offset-[3px] transition-colors group-hover:decoration-foreground">
                        {channel.title}
                      </span>
                      <ArrowUpRight aria-hidden="true" className="size-4 text-muted-foreground transition-colors group-hover:text-foreground" />
                    </span>
                    <span className="font-sans text-[15px] leading-relaxed text-muted-foreground">
                      {channel.body}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </Section>
    </>
  );
}
