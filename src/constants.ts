
import { Section } from './types';

export const BLUEPRINT_ETP: Section[] = [
  {
    id: '1',
    number: 1,
    title: 'Descrição da Necessidade',
    content: '',
    status: 'pending',
    approvalStatus: 'pending',
    provider: 'Anthropic',
    model: 'Claude 3.5 Sonnet',
  },
  {
    id: '2',
    number: 2,
    title: 'Alinhamento com o Planejamento',
    content: '',
    status: 'pending',
    approvalStatus: 'pending',
    provider: 'OpenAI',
    model: 'GPT-4o',
  },
  {
    id: '3',
    number: 3,
    title: 'Requisitos da Contratação',
    content: '',
    status: 'pending',
    approvalStatus: 'pending',
    provider: 'IBM watsonx',
    model: 'Granite 3.0',
  },
  {
    id: '4',
    number: 4,
    title: 'Estimativa de Quantidades',
    content: '',
    status: 'pending',
    approvalStatus: 'pending',
    provider: 'Anthropic',
    model: 'Claude 3.5 Sonnet',
  },
  {
    id: '5',
    number: 5,
    title: 'Levantamento de Mercado',
    content: '',
    status: 'pending',
    approvalStatus: 'pending',
    provider: 'OpenAI',
    model: 'GPT-4o',
  },
  {
    id: '6',
    number: 6,
    title: 'Descrição da Solução',
    content: '',
    status: 'pending',
    approvalStatus: 'pending',
    provider: 'Anthropic',
    model: 'Claude 3.5 Sonnet',
  },
  {
    id: '7',
    number: 7,
    title: 'Responsáveis pela Elaboração',
    content: 'Nome: João Silva\nCargo: Analista de Compras',
    status: 'completed',
    approvalStatus: 'approved',
    provider: 'Manual',
    model: 'Formulário',
    isManual: true
  }
];

export const MOCK_VERSIONS = [
  {
    id: 'v1',
    timestamp: '2024-03-18 10:30',
    avgScore: 82,
    sectionsCount: 7,
    status: 'Finalizada',
    providers: ['Anthropic', 'OpenAI']
  },
  {
    id: 'v2',
    timestamp: '2024-03-18 11:15',
    avgScore: 75,
    sectionsCount: 7,
    status: 'Em revisão',
    providers: ['Anthropic', 'IBM']
  }
];
