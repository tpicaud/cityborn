import type { Pack, Theme, ThemeIcon } from '@cityborn/api';
import {
  type CatalogRow,
  type PackImageFallback,
  type ThemeFilteredPacks,
  usePackImageFallback,
  useThemeFilteredPacks,
} from '@cityborn/client/session';
import {
  BodyText,
  Button,
  CardRow,
  CardRowPlaceholder,
  FilterBar,
  FilterTag,
  ImageCard,
  Screen,
} from '@cityborn/design-system';
import { SvgXml } from 'react-native-svg';
import { View } from 'tamagui';

type PackCatalogProps = {
  title: string;
  actionLabel: string;
  onPlay: (pack: Pack) => Promise<void>;
  onBack?: () => void;
  isScreenFocused?: boolean;
  bottomSafeArea?: boolean;
};

function ThemeIconGlyph({ icon }: { icon: ThemeIcon }) {
  return <SvgXml xml={icon.svg} width="100%" height="100%" color="white" />;
}

function PackCard({
  pack,
  actionLabel,
  onPlay,
}: {
  pack: Pack;
  actionLabel: string;
  onPlay: (pack: Pack) => Promise<void>;
}) {
  const { imageUrl, showNeutralImage }: PackImageFallback =
    usePackImageFallback({ pack });

  return (
    <ImageCard
      title={pack.name}
      imageUrl={imageUrl}
      onImageError={showNeutralImage}
      action={{ label: actionLabel, onPress: () => onPlay(pack) }}
    />
  );
}

export function PackCatalog({
  title,
  actionLabel,
  onPlay,
  onBack,
  isScreenFocused,
  bottomSafeArea,
}: PackCatalogProps) {
  const {
    isLoading,
    themes,
    selectedTheme,
    selectTheme,
    catalogRows,
    catalogSectionsLoadFailed,
    reloadCatalogSections,
  }: ThemeFilteredPacks = useThemeFilteredPacks({ isScreenFocused });

  return (
    <Screen
      title={title}
      onBack={onBack}
      bottomSafeArea={bottomSafeArea}
      scrollable
    >
      {isLoading ? (
        <CardRowPlaceholder />
      ) : (
        <View gap="4 md:5">
          <FilterBar label="Filtrer les packs par thème">
            <FilterTag
              label="Tous"
              selected={selectedTheme === undefined}
              onPress={() => selectTheme(undefined)}
            />
            {themes.map((theme: Theme) => (
              <FilterTag
                key={theme.id}
                label={theme.name}
                icon={<ThemeIconGlyph icon={theme.icon} />}
                selected={theme.id === selectedTheme?.id}
                onPress={() => selectTheme(theme.id)}
              />
            ))}
          </FilterBar>
          {catalogRows.length === 0 ? (
            <BodyText>Aucun pack pour l’instant. Reviens vite !</BodyText>
          ) : (
            catalogRows.map((row: CatalogRow) => (
              <CardRow key={row.key} title={row.title}>
                {row.packs.map((pack: Pack) => (
                  <PackCard
                    key={pack.id}
                    pack={pack}
                    actionLabel={actionLabel}
                    onPlay={onPlay}
                  />
                ))}
              </CardRow>
            ))
          )}
          {catalogSectionsLoadFailed && (
            <View gap="2" items="flex-start">
              <BodyText>Impossible de charger les packs.</BodyText>
              <Button
                compact
                variant="outline"
                label="Réessayer"
                onPress={reloadCatalogSections}
              />
            </View>
          )}
        </View>
      )}
    </Screen>
  );
}
