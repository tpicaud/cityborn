import { extendApi } from '@anatine/zod-openapi';
import { GameConfigSchema } from '../src/game/game.schema';

extendApi(GameConfigSchema, { required: ['categories'] });
