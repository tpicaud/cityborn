'use client';

import {
  type GameConfigChanges,
  type PlayerId,
  type Session,
  SessionMode,
} from '@cityborn/api';
import {
  type PackSelection,
  type PlayerConnectionStatus,
  type PlayerKick,
  type PlayerNameForm,
  playerConnectionStatus,
  type SessionInvitation,
  sortPlayersConnectedFirst,
  usePackSelection,
  usePlayerKick,
  usePlayerNameForm,
  useSessionInvitation,
} from '@cityborn/client/session';
import 'leaflet/dist/leaflet.css';
import ArrowCircleRightIcon from '@mui/icons-material/ArrowCircleRight';
import CloseIcon from '@mui/icons-material/Close';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  List,
  ListItem,
  ListItemText,
  TextField,
  Typography,
} from '@mui/material';
import dynamic from 'next/dynamic';
import IconButton from '@/components/ui/buttons/IconButton';
import LoadingButton from '@/components/ui/buttons/LoadingButton';
import LoadingDialog from '@/components/ui/loaders/LoadingDialog';
import { useNavigation } from '@/lib/navigation';
import { sharing } from '@/lib/sharing/sharing';
import { PackThemeFilters } from './PackThemeFilters';
import { PackVisual } from './PackVisual';
import { PlayerKickDialog } from './PlayerKickDialog';

type LobbyComponentProps = {
  localPlayerID: PlayerId | undefined;
  session: Session;
  isHost: boolean;
  handleUpdateGameConfig: (changes: GameConfigChanges) => Promise<void>;
  handleStartGame: () => Promise<void>;
  handleKickPlayer: (kickedPlayerID: PlayerId) => Promise<void>;
  handleJoinSession?: (playerID: PlayerId) => Promise<void>;
};

const playerConnectionLabels: Record<
  PlayerConnectionStatus,
  string | undefined
> = {
  connected: 'Connecté',
  disconnected: 'Déconnecté',
  unknown: undefined,
};

const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false },
);
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false },
);

export const Lobby = ({
  localPlayerID,
  session,
  isHost,
  handleUpdateGameConfig,
  handleStartGame,
  handleKickPlayer,
  handleJoinSession,
}: LobbyComponentProps) => {
  const { invite, copyCode, result, codeCopied }: SessionInvitation =
    useSessionInvitation({ session, sharing });
  const playerNameForm: PlayerNameForm = usePlayerNameForm();
  const playerKick: PlayerKick = usePlayerKick({
    kickPlayer: handleKickPlayer,
  });
  const navigation = useNavigation();
  const {
    isLoading: isLoadingPacks,
    themes,
    selectedTheme,
    selectTheme,
    packs,
    playPack,
  }: PackSelection = usePackSelection({
    updateGameConfig: handleUpdateGameConfig,
    startGame: handleStartGame,
  });

  const submitPlayerName = playerNameForm.handleSubmit(async ({ playerID }) => {
    await handleJoinSession?.(playerID);
  });

  if (isLoadingPacks) {
    return <LoadingDialog message="Chargement des packs" />;
  }

  return (
    <div className="relative h-screen overflow-hidden">
      <div className="absolute inset-0">
        <MapContainer
          center={[0, 0]}
          zoom={3}
          zoomControl={false}
          className="h-full w-full z-0"
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
        </MapContainer>
        <div className="absolute inset-0 bg-black opacity-60 z-10 pointer-events-none"></div>
      </div>

      <div
        className="relative z-10 flex flex-col items-center justify-center 
                            bg-transparent h-full w-full pointer-events-none"
      >
        <Box
          className={
            session.mode === SessionMode.SOLO
              ? 'flex flex-col items-center gap-2 p-6 bg-slate-100 shadow-xl rounded-2xl max-w-[95%] min-w-80 sm:w-[70%] md:w-[55%] lg:max-w-xl max-h-[92%] overflow-y-auto pointer-events-auto'
              : 'flex flex-col items-center gap-2 p-6 bg-slate-100 shadow-xl rounded-2xl max-w-[95%] min-w-80 sm:w-[85%] md:w-[75%] lg:max-w-3xl max-h-[92%] overflow-y-auto pointer-events-auto'
          }
        >
          <Typography variant="h5">{session.mode.toUpperCase()}</Typography>

          {session.mode === SessionMode.MULTI && (
            <div className="flex flex-col items-center justify-center w-[30%] min-w-40">
              <Typography variant="subtitle1">Code</Typography>
              <TextField
                fullWidth
                value={session.id}
                variant="outlined"
                slotProps={{
                  input: {
                    readOnly: true,
                    endAdornment: (
                      <IconButton
                        onClick={copyCode}
                        aria-label="Copier le code"
                      >
                        <ContentCopyIcon />
                      </IconButton>
                    ),
                  },
                }}
              />

              {localPlayerID && (
                <LoadingButton
                  variant="contained"
                  color="primary"
                  onClick={invite}
                  sx={{ mt: 1 }}
                >
                  Inviter
                </LoadingButton>
              )}
              {result === 'copied' && (
                <Typography variant="caption" color="success.main">
                  Lien copié !
                </Typography>
              )}
              {codeCopied && (
                <Typography variant="caption" color="success.main">
                  Code copié !
                </Typography>
              )}
            </div>
          )}

          <div className="flex flex-col sm:flex-row justify-start items-stretch gap-4 sm:gap-8 max-w-full w-full">
            {session.mode !== SessionMode.SOLO && (
              <List
                sx={{
                  flex: { xs: '1 1 auto', sm: '1 1 50%' },
                  p: 0,
                  '& .MuiListItem-root': {
                    py: 0.5,
                  },
                  '& .MuiListItemText-primary': {
                    fontSize: { xs: '0.85rem', md: '1rem' },
                  },
                  '& .MuiListItemText-secondary': {
                    fontSize: { xs: '0.75rem', md: '0.90rem' },
                  },
                }}
              >
                {sortPlayersConnectedFirst(session.players).map((player) => (
                  <ListItem
                    key={player.username}
                    divider
                    secondaryAction={
                      isHost &&
                      player.username !== session.hostID && (
                        <IconButton
                          edge="end"
                          aria-label={`Exclure ${player.username}`}
                          title={`Exclure ${player.username}`}
                          onClick={() =>
                            playerKick.requestKick(player.username)
                          }
                        >
                          <CloseIcon />
                        </IconButton>
                      )
                    }
                  >
                    <ListItemText
                      primary={
                        player.username === session.hostID
                          ? `${player.username} (Host)`
                          : `${player.username}`
                      }
                      secondary={
                        playerConnectionLabels[playerConnectionStatus(player)]
                      }
                      sx={{
                        color:
                          playerConnectionStatus(player) === 'disconnected'
                            ? 'text.disabled'
                            : 'text.primary',
                      }}
                    />
                  </ListItem>
                ))}
              </List>
            )}

            <div
              className={
                session.mode === SessionMode.SOLO
                  ? 'w-full max-w-full sm:max-w-xl mx-auto flex flex-col gap-3'
                  : 'w-full sm:w-[300px] md:w-[400px] max-w-full sm:shrink-0 flex flex-col gap-3'
              }
            >
              <PackThemeFilters
                themes={themes}
                selectedTheme={selectedTheme}
                selectTheme={selectTheme}
              />
              <Typography variant="subtitle1" noWrap>
                {selectedTheme?.name ?? 'Packs'}
              </Typography>
              <Box
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 1,
                  maxHeight: { xs: 400, md: 520 },
                  overflowY: 'auto',
                }}
              >
                {packs.map((pack) => (
                  <Box
                    key={pack.id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 3,
                      minHeight: 80,
                      px: 1,
                      py: 1,
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      '&:last-of-type': { borderBottom: 0 },
                    }}
                  >
                    <PackVisual pack={pack} />
                    <Typography
                      sx={{
                        fontSize: { xs: '1rem', md: '1.15rem' },
                        fontWeight: 500,
                        flex: 1,
                        minWidth: 0,
                        overflowWrap: 'break-word',
                      }}
                    >
                      {pack.name}
                    </Typography>
                    <LoadingButton
                      size="small"
                      variant="contained"
                      disabled={!isHost}
                      onClick={() => playPack(pack)}
                      sx={{ width: 96, fontSize: '0.7rem', flexShrink: 0 }}
                    >
                      Jouer
                    </LoadingButton>
                  </Box>
                ))}
              </Box>
            </div>
          </div>

          <LoadingButton
            variant="contained"
            color="primary"
            fullWidth
            disabled={!isHost}
            onClick={() => navigation.push('/')}
          >
            Menu
          </LoadingButton>
        </Box>
      </div>

      <PlayerKickDialog
        isOpen={playerKick.isConfirmationOpen}
        playerID={playerKick.targetPlayerID}
        onCancel={playerKick.cancelKick}
        onConfirm={playerKick.confirmKick}
      />

      <Dialog open={session.mode === SessionMode.MULTI && !localPlayerID}>
        <DialogTitle>
          <p>Entrez votre pseudo</p>
        </DialogTitle>
        <DialogContent className="flex flex-col justify-center">
          <TextField
            fullWidth
            style={{ marginTop: 10 }}
            label={'Pseudo'}
            variant="outlined"
            {...playerNameForm.register('playerID')}
            error={!!playerNameForm.formState.errors.playerID}
            helperText={playerNameForm.formState.errors.playerID?.message}
          />
          <LoadingButton
            variant="contained"
            color="primary"
            style={{ marginTop: 10 }}
            onClick={submitPlayerName}
          >
            <ArrowCircleRightIcon />
          </LoadingButton>
        </DialogContent>
      </Dialog>
    </div>
  );
};
