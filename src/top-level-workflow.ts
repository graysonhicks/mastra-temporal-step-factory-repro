import { Mastra } from '@mastra/core/mastra';
import { init } from '@mastra/temporal';

const { createWorkflow, createStep } = init({
  client: undefined as any,
  taskQueue: 'mastra',
});

const echoStep = createStep({
  id: 'echo',
  execute: async ({ inputData }) => inputData,
});

const topLevelWorkflow = createWorkflow({
  id: 'top-level-workflow',
}).then(echoStep);

topLevelWorkflow.commit();

export const mastra = new Mastra({
  workflows: { topLevelWorkflow },
});

