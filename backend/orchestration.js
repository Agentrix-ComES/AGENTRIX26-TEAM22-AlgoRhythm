/**
 * Orchestration Graph for PathFinder Ceylon (Backend version)
 */
import { AgenticState } from './state.js';
import { PlanningAgent, MonitoringAgent, ReplanningAgent, LanguageAgent } from './agents.js';

export class Orchestrator {
  constructor(initialProfile = {}) {
    this.state = new AgenticState(initialProfile);
    
    this.planningAgent = new PlanningAgent();
    this.monitoringAgent = new MonitoringAgent();
    this.replanningAgent = new ReplanningAgent();
    this.languageAgent = new LanguageAgent();

    this.eventHandlers = {
      "DISRUPTION_DETECTED": [
        async (disruption) => {
          await this.replanningAgent.replan(this.state, disruption);
        }
      ]
    };
  }

  on(event, handler) {
    if (!this.eventHandlers[event]) {
      this.eventHandlers[event] = [];
    }
    this.eventHandlers[event].push(handler);
  }

  async emit(event, data) {
    this.state.log("Orchestrator", `Event Emitted: ${event}`);
    const handlers = this.eventHandlers[event] || [];
    for (const handler of handlers) {
      try {
        await handler(data);
      } catch (err) {
        this.state.log("Orchestrator", `Error in handler for ${event}: ${err.message}`);
      }
    }
  }

  async initializePlan() {
    await this.planningAgent.run(this.state);
  }

  async runMonitoringCheck(type, simulatedTimeout = false) {
    const disruption = await this.monitoringAgent.check(this.state, type, simulatedTimeout);
    if (disruption) {
      await this.emit("DISRUPTION_DETECTED", disruption);
    }
  }
}
