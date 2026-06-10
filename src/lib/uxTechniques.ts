
import type { Requirement } from './supabaseClient';
import techniqueDetails from '@/data/uxTechniqueDetails.json';

interface TechniqueDetail {
  technique: string;
  slug: string;
  existingUsers: "Yes" | "No";
  process5D: "Discover" | "Define" | "Design" | "Develop" | "Deliver";
  heartFramework: string;
  metricType: string;
  techniqueOutcome?: string;
  mvpFeasibility?: {
    possible: "Yes" | "No";
    participants?: string;
    designerHours?: string;
  };
  outputTypeCompatibility?: string[];
}

const allTechniques: TechniqueDetail[] = techniqueDetails as TechniqueDetail[];

export function getFilteredTechniques(requirement: Requirement): Record<string, { name: string; techniqueOutcome?: string; slug: string }[]> {
  const recommendations: Record<string, { name: string; techniqueOutcome?: string; slug: string; score?: number }[]> = {
    Discover: [],
    Define: [],
    Design: [],
    Develop: [],
    Deliver: [],
  };

  if (!requirement) return recommendations;

  allTechniques.forEach(tech => {
    // 1. Match by existing users context
    const userContext = requirement.existing_users ? "Yes" : "No";
    const userMatch = tech.existingUsers === userContext;
    if (!userMatch) return;

    // 2. Filter by MVP feasibility if MVP is required
    if (requirement.is_mvp && tech.mvpFeasibility?.possible === "No") return;

    // 3. Filter by competitors - exclude competitive analysis if no competitors
    if (!requirement.has_competitors && tech.technique.includes("Competitive")) return;

    // 4. Filter by output type compatibility
    if (tech.outputTypeCompatibility && requirement.output_type) {
      const outputTypes = Array.isArray(requirement.output_type) ? requirement.output_type : [requirement.output_type];
      const hasCompatibility = outputTypes.some(type => tech.outputTypeCompatibility?.includes(type));
      if (!hasCompatibility) return;
    }

    // 5. Filter by metric type preference based on outcomes selected
    if (requirement.outcome && requirement.outcome.length > 0 && !requirement.outcome.includes(tech.metricType)) return;

    // Calculate relevance score based on legitimate UX priorities
    let score = 0;
    
    // Mobile priority (genuinely more relevant for mobile projects)
    if (tech.technique.toLowerCase().includes("mobile")) score += 2;
    
    // MVP efficiency (real time savings matter for MVPs)
    if (requirement.is_mvp && tech.mvpFeasibility?.designerHours) {
      const hours = parseInt(tech.mvpFeasibility.designerHours) || 0;
      if (hours <= 16) score += 1;
      if (hours <= 8) score += 0.5;
    }
    
    // New project boost (techniques ideal for new products)
    if (!requirement.existing_users && tech.existingUsers === "No") score += 1;
    
    // Quantitative match (exact data need match)
    if (requirement.outcome && requirement.outcome.includes(tech.metricType)) score += 2;

    // Include all techniques that passed filters, but with scoring
    recommendations[tech.process5D].push({
      name: tech.technique,
      techniqueOutcome: tech.techniqueOutcome,
      slug: tech.slug,
      score: score
    });
  });

  // Sort each phase by score (highest first) and take top 3
  Object.keys(recommendations).forEach(phase => {
    recommendations[phase] = recommendations[phase]
      .sort((a, b) => (b.score || 0) - (a.score || 0))
      .slice(0, 3)
      .map(({ score, ...rest }) => rest);
  });

  return recommendations as Record<string, { name: string; techniqueOutcome?: string; slug: string }[]>;
}
