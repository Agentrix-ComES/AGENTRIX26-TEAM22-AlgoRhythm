import express from 'express';
import cors from 'cors';
import { Orchestrator } from './orchestration.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// In-memory active Orchestrator session
let orchestrator = new Orchestrator({
  name: "Rohan Fernando",
  budget: "moderate",
  interests: ["culture", "hiking"]
});

// Helper to format response payload
const getSerializedState = () => {
  return {
    profile: orchestrator.state.profile,
    itinerary: orchestrator.state.itinerary,
    currentLocation: orchestrator.state.currentLocation,
    currentWeather: orchestrator.state.currentWeather,
    activeDisruptions: orchestrator.state.activeDisruptions,
    systemStatus: orchestrator.state.systemStatus,
    logs: orchestrator.state.logs,
    lastUpdated: orchestrator.state.lastUpdated
  };
};

// Route: Get current state
app.get('/api/state', (req, res) => {
  res.json(getSerializedState());
});

// Route: Initialize plan
app.post('/api/initialize', async (req, res) => {
  try {
    orchestrator.state.log("System", "Received initialize request from client.");
    await orchestrator.initializePlan();
    
    // Also simulate LanguageAgent batching automatically
    orchestrator.languageAgent.queueTranslation("Temple");
    orchestrator.languageAgent.queueTranslation("Train");
    orchestrator.languageAgent.queueTranslation("Bus");
    const translations = await orchestrator.languageAgent.flushBatch(orchestrator.state);

    res.json({
      state: getSerializedState(),
      translations
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Route: Trigger simulation disruption checks
app.post('/api/disruption', async (req, res) => {
  const { type, timeoutSimulation } = req.body;
  try {
    orchestrator.state.log("System", `Received disruption check trigger for type: ${type}`);
    await orchestrator.runMonitoringCheck(type, timeoutSimulation);
    res.json(getSerializedState());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Route: Reset orchestrator session
app.post('/api/reset', (req, res) => {
  orchestrator = new Orchestrator({
    name: "Rohan Fernando",
    budget: "moderate",
    interests: ["culture", "hiking"]
  });
  orchestrator.state.log("System", "Orchestrator session reset via API.");
  res.json(getSerializedState());
});

app.listen(PORT, () => {
  console.log(`🚀 PathFinder Ceylon Agent Backend running at http://localhost:${PORT}`);
});
