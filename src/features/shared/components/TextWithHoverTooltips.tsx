import { Fragment, useMemo } from 'react';

import type { DescriptionToken } from '@/lib/descriptionMarkup';
import { storage, StorageKey } from '@/lib/localStorage';
import { useLocalCharacter } from '@/hooks/useLocalEditEntity';
import { getOptionalActorProfile } from '@/features/actor-profiles/selectors';
import { usePublishedCharacter } from '@/features/characters/components/character-detail/PublishedCharacterContext';
import Tooltip from '@/components/ui/Tooltip';

import { renderTextWithTooltips } from './text-with-hover-tooltips/renderTextWithTooltips';
import {
  buildTextWithHoverTooltipTokens,
  claimDamageSuffixes,
} from './text-with-hover-tooltips/textWithHoverTooltipTokens';
import type { RenderTextPart } from './text-with-hover-tooltips/types';

type TextWithHoverTooltipsProps = {
  text: string;
};

const markdownHighlightClassName =
  'box-decoration-clone rounded-[2px] bg-amber-100/70 px-0.5 font-medium text-amber-950 dark:bg-amber-300/15 dark:text-amber-100';

const shouldMeasureTooltipParsing = (): boolean => {
  if (process.env.NODE_ENV === 'production' || typeof window === 'undefined') {
    return false;
  }

  return storage.getItem(StorageKey.TooltipMeasurement) === '1';
};

const getCurrentTime = (): number =>
  typeof performance === 'undefined' ? Date.now() : performance.now();

export default function TextWithHoverTooltips({ text: rawText }: TextWithHoverTooltipsProps) {
  const localCharacterCtx = useLocalCharacter();
  const currentCharacterId = localCharacterCtx.characterId;
  const localCharacter = usePublishedCharacter(currentCharacterId);
  const actorProfile = localCharacter ? getOptionalActorProfile(currentCharacterId) : undefined;
  const attackBoost = localCharacter && !actorProfile ? null : (actorProfile?.attack ?? 0);
  const wallCrackDamageBoost =
    localCharacter?.factionId === 'mouse' ? actorProfile?.wallDamage : undefined;
  const parsedText = useMemo(
    () => buildTextWithHoverTooltipTokens(rawText, currentCharacterId),
    [currentCharacterId, rawText]
  );
  const referencedBuffIds = useMemo(() => {
    const ids = new Set<string>();
    for (const match of rawText.matchAll(/!\{(\d+)(?:-(\d+))?\}/g)) {
      if (match[1]) ids.add(match[1]);
      if (match[2]) ids.add(match[2]);
    }
    return [...ids];
  }, [rawText]);

  const colorfulHighlightedParts = useMemo(() => {
    const shouldMeasure = shouldMeasureTooltipParsing();
    const startTime = shouldMeasure ? getCurrentTime() : 0;
    const renderParts = (
      tokens: DescriptionToken[],
      linkedTargets: Set<string>,
      surface: 'description' | 'label' | 'tooltip',
      highlighted = false
    ): RenderTextPart[] =>
      claimDamageSuffixes(tokens, attackBoost !== null).map((token, index) => {
        if (token.type === 'text') {
          const parts = renderTextWithTooltips(
            token.text,
            attackBoost,
            index,
            wallCrackDamageBoost,
            currentCharacterId,
            linkedTargets,
            {
              numberStyle: highlighted ? 'inherit' : surface === 'tooltip' ? 'tooltip' : 'default',
              enableUnitQuantityTokens: surface === 'description',
            }
          );
          return (
            <Fragment key={index}>
              {parts.map((part, i) => (
                <Fragment key={i}>{part}</Fragment>
              ))}
            </Fragment>
          );
        }
        if (token.type === 'hoverTooltip') {
          return (
            <Tooltip key={index} content={renderParts(token.content, new Set(), 'tooltip')}>
              {renderParts(token.label, linkedTargets, 'label', highlighted)}
            </Tooltip>
          );
        }
        const children = renderParts(
          token.children,
          linkedTargets,
          surface,
          highlighted || token.type === 'highlight'
        );
        return token.type === 'bold' ? (
          <strong key={index} className='font-bold'>
            {children}
          </strong>
        ) : (
          <span key={index} className={markdownHighlightClassName}>
            {children}
          </span>
        );
      });

    const renderedParts = renderParts(parsedText.tokens, new Set(), 'description');

    if (shouldMeasure) {
      console.debug('[TextWithHoverTooltips]', {
        durationMs: Number((getCurrentTime() - startTime).toFixed(2)),
        inputLength: rawText.length,
        parsedTextLength: parsedText.text.length,
        tokenCount: parsedText.tokens.length,
        finalPartCount: renderedParts.length,
        actorProfileAvailable: actorProfile !== undefined,
      });
    }

    return renderedParts;
  }, [attackBoost, currentCharacterId, rawText, parsedText, actorProfile, wallCrackDamageBoost]);

  return (
    <>
      {referencedBuffIds.map((id) => (
        <span key={id} id={`buff-${id}`} className='scroll-mt-24' aria-hidden='true' />
      ))}
      {colorfulHighlightedParts}
    </>
  );
}
