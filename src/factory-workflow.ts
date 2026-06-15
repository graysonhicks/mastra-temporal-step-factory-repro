import { Mastra } from '@mastra/core/mastra';
import { init } from '@mastra/temporal';

const { createWorkflow, createStep } = init({
  client: undefined as any,
  taskQueue: 'mastra',
});

function makeEchoStep() {
  return createStep({
    id: 'echo',
    execute: async ({ inputData }) => inputData,
  });
}

const echoStep = makeEchoStep();

const factoryWorkflow = createWorkflow({
  id: 'factory-workflow',
}).then(echoStep);

factoryWorkflow.commit();

export const mastra = new Mastra({
  workflows: { factoryWorkflow },
});

