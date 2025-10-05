import { PinoLogger } from '@mastra/loggers';

import { LOG_LEVEL } from '../constants/environments';

export const logger = new PinoLogger({
  name: 'Mastra',
  level: LOG_LEVEL,
});
