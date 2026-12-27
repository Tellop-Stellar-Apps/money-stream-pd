'use client';

import { ArrowDownToLine } from 'lucide-react';

import { t } from '../lib/i18n/index.js';
import type { Locale } from '../lib/i18n/index.js';
import type { StreamStage } from '../lib/stellar/stream.ts';

import type { StreamFigures } from './stream-view.ts';
import { WaitButton, useWait } from './wallet-card.tsx';

/** Why the connected wallet cannot send a call, said beside what rests because of it; nothing while it is still being read. */
export function MissingMoneyLine({ missing, locale }: { readonly missing: 'none' | 'unread' | null; readonly locale: Locale }) {
  if (missing === null) return null;
  return <p className="stream-fine">{missing === 'none' ? t('stream.needsTestMoney', locale) : t('stream.moneyUnread', locale)}</p>;
}

/** A wallet action of one stream: it reports each step through `onStage`. */
export type StreamAction = (onStage: (stage: StreamStage) => void) => Promise<void>;

/**
 * The buttons under one of the connected wallet's streams: "Take what is
 * ready" for its receiver while something is ready, "Stop" for its sender
 * while it runs, and "Hide from my list" for its receiver while the stream is
 * in the list, with a line that says how to find it again.
 * A button that could only be refused is not drawn. "Take" is
 * an outlined pill with an azure edge, azure words and an arrow (the
 * `stream-take` rule in `globals.css`), and the others the plain outlined one:
 * the page's one filled azure button stays the form's, or the wallet card's.
 * All rest while any wallet action on the page is underway, or while the
 * wallet is not known to hold test XLM to pay the network's small fee with:
 * a line then says why, unless that reading is still underway.
 */
export function StreamActions(props: {
  readonly locale: Locale;
  readonly number: number;
  readonly figures: StreamFigures;
  readonly busy: boolean;
  /** Whether the wallet is known to hold test XLM: without it no call can be sent. */
  readonly funded: boolean;
  /** Why it is not: the wallet has none, or its test XLM could not be read; `null` while that reading is underway. */
  readonly missing: 'none' | 'unread' | null;
  readonly take: StreamAction;
  readonly stop: StreamAction;
  /** `null` when this wallet has no such stream in its received list. */
  readonly hide: StreamAction | null;
}) {
  const { locale, figures, hide } = props;
  const taking = useWait();
  const stopping = useWait();
  const hiding = useWait();
  const resting = props.busy || !props.funded;

  if (!figures.mayTake && !figures.mayStop && hide === null) return null;
  return (
    <div className="flex flex-col items-start gap-2">
      {figures.mayTake ? (
        <div className="stream-take">
          <WaitButton busy={resting} locale={locale} onClick={() => void taking.run(props.take)} variant="outline" wait={taking.wait}>
            <ArrowDownToLine aria-hidden="true" data-icon="inline-start" />
            {t('stream.take', locale)}
          </WaitButton>
        </div>
      ) : null}
      {figures.mayStop ? (
        <WaitButton busy={resting} locale={locale} onClick={() => void stopping.run(props.stop)} variant="outline" wait={stopping.wait}>
          {t('stream.stop', locale)}
        </WaitButton>
      ) : null}
      {hide === null ? null : (
        <>
          <WaitButton busy={resting} locale={locale} onClick={() => void hiding.run(hide)} variant="outline" wait={hiding.wait}>
            {t('stream.hide', locale)}
          </WaitButton>
          <p className="stream-fine">{t('stream.hideNote', locale, { number: String(props.number) })}</p>
        </>
      )}
      {props.funded ? null : <MissingMoneyLine locale={locale} missing={props.missing} />}
    </div>
  );
}
