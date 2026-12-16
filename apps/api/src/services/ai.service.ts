/**
 * Claude AI Integration for game analysis and stats
 */
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic();

export interface GameAnalysis {
  highlights: string[];
  playerPerformance: { [playerId: string]: string };
  keyMoments: string[];
  recommendations: string[];
}

export interface TrainingPlan {
  week: number;
  sessions: TrainingSession[];
  focus: string;
  difficulty: string;
}

export interface TrainingSession {
  day: string;
  type: string;
  duration: number;
  exercises: string[];
  focus: string;
}

/**
 * Analyze a completed match using Claude AI
 */
export async function analyzeGameWithAI(
  matchStats: any,
  teamStats: any,
  opponentStats: any
): Promise<GameAnalysis> {
  const prompt = `
You are an expert football/soccer coach analyzing a match.

Match Statistics:
${JSON.stringify(matchStats, null, 2)}

Team Statistics:
${JSON.stringify(teamStats, null, 2)}

Opponent Statistics:
${JSON.stringify(opponentStats, null, 2)}

Provide a JSON response with:
1. highlights: Array of 3-5 key moments from the match
2. playerPerformance: Object with playerId -> performance analysis
3. keyMoments: Array of tactical decisions that changed the match
4. recommendations: Array of improvements for next match

Respond ONLY with valid JSON.
  `;

  try {
    const message = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
    return JSON.parse(responseText);
  } catch (error) {
    console.error('AI analysis error:', error);
    return {
      highlights: [],
      playerPerformance: {},
      keyMoments: [],
      recommendations: [],
    };
  }
}

/**
 * Generate personalized training plan for a team
 */
export async function generateTrainingPlan(
  teamStrengths: string[],
  teamWeaknesses: string[],
  targetSkills: string[],
  level: string
): Promise<TrainingPlan> {
  const prompt = `
You are an expert football/soccer training coach. Generate a 4-week training plan.

Team Profile:
- Strengths: ${teamStrengths.join(', ')}
- Weaknesses: ${teamWeaknesses.join(', ')}
- Target Skills: ${targetSkills.join(', ')}
- Level: ${level}

Generate a JSON response with training plans for weeks 1-4, each containing:
- week: number
- sessions: array of daily training sessions with day, type, duration (minutes), exercises array, focus
- focus: overall week focus
- difficulty: 'beginner' | 'intermediate' | 'advanced'

Respond ONLY with valid JSON.
  `;

  try {
    const message = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
    return JSON.parse(responseText);
  } catch (error) {
    console.error('Training plan generation error:', error);
    return {
      week: 1,
      sessions: [],
      focus: 'General conditioning',
      difficulty: 'beginner',
    };
  }
}

/**
 * Get tactical advice from Claude
 */
export async function getTacticalAdvice(
  teamFormation: string,
  opponentFormation: string,
  recentResults: string[]
): Promise<string[]> {
  const prompt = `
You are an expert football/soccer tactical advisor.

Team Formation: ${teamFormation}
Opponent Formation: ${opponentFormation}
Recent Results: ${recentResults.join(', ')}

Provide 5 tactical recommendations as a JSON array of strings. Each recommendation should be specific and actionable.

Respond ONLY with valid JSON array of strings.
  `;

  try {
    const message = await client.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 512,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const responseText = message.content[0].type === 'text' ? message.content[0].text : '[]';
    return JSON.parse(responseText);
  } catch (error) {
    console.error('Tactical advice error:', error);
    return [];
  }
}
