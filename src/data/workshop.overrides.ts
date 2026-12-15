import type { WorkshopCard } from '../types/portfolio';

export const workshopOverrides: WorkshopCard[] = [
  {
    repo: 'use-shadcn',
    title: 'use-shadcn',
    tagline: 'AI agent skill for refactoring legacy UI and building enterprise interfaces with shadcn/ui, Obsidian Dark & High-Contrast Light, capsule geometry',
    tags: ['AI Skills', 'Design Systems', 'Developer Tools'],
    stack: ['TypeScript', 'Tailwind CSS', 'shadcn/ui'],
    description: 'Cross-platform AI agent skill enforcing Obsidian theme tokens, capsule ergonomics, and automated legacy UI refactoring.',
  },
  {
    repo: 'dsh-agent-mcp',
    title: 'dsh-agent-mcp',
    tagline: 'MCP server connecting Antigravity, Claude and Cursor to DeepSeek Harness for $0-cost autonomous coding and dual-agent verification',
    tags: ['AI Agents', 'Developer Tools'],
    stack: ['TypeScript', 'Python', 'MCP', 'Docker'],
    description: 'Open-source MCP server running isolated dual-agent coding tasks against local and free LLM backends with zero token cost.',
  },
  {
    repo: 'document_rag',
    title: 'Document RAG',
    tagline: 'On-premises RAG engine with local LLM inference, zero cloud data egress, and source-grounded citation',
    tags: ['Applied AI', 'Local LLMs', 'RAG'],
    stack: ['Python', 'FastAPI', 'Ollama'],
    description: 'On-premises Retrieval-Augmented Generation engine running local LLM inference with zero cloud data egress and grounded technical manual search.',
  },
  {
    repo: 'ai-vision-annotator',
    title: 'AI Vision Annotator',
    tagline: 'TODO(eklavya): needs description + screenshot before listing',
    tags: ['Computer Vision', 'TypeScript'],
    stack: ['TypeScript', 'React', 'FastAPI'],
    description: 'TODO(eklavya): add verified description and screenshot before listing',
  },
  {
    repo: 'ai-procurement-auditor',
    title: 'AI Procurement Auditor',
    tagline: 'TODO(eklavya): needs description + screenshot before listing',
    tags: ['AI Agents', 'TypeScript'],
    stack: ['TypeScript'],
    description: 'TODO(eklavya): add verified description and screenshot before listing',
  },
  {
    repo: 'mqtt-queue',
    title: 'mqtt-queue',
    tagline: 'Lightweight MQTT topic queuing and structured logging utility for edge nodes',
    tags: ['IoT', 'Networking', 'Developer Tools'],
    stack: ['JavaScript', 'Node.js', 'MQTT'],
    description: 'Lightweight queuing and logging utility for MQTT topic messages in edge computing environments.',
  },
];
