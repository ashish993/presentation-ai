/**
 * Presentation Template Validation Utilities
 * Ensures generated presentations meet quality and format standards
 */

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  slideCount: number;
  layoutDistribution: Record<string, number>;
}

export interface SlideValidation {
  hasLayout: boolean;
  hasContent: boolean;
  hasImage: boolean;
  layoutType: string | null;
  contentComponents: string[];
}

/**
 * Validates XML presentation structure and content quality
 */
export function validatePresentationXML(
  xmlContent: string,
  expectedSlides: number
): ValidationResult {
  const result: ValidationResult = {
    isValid: true,
    errors: [],
    warnings: [],
    slideCount: 0,
    layoutDistribution: { left: 0, right: 0, vertical: 0 }
  };

  try {
    // Basic XML structure validation
    if (!xmlContent.includes('<PRESENTATION>') || !xmlContent.includes('</PRESENTATION>')) {
      result.errors.push('Missing PRESENTATION root element');
      result.isValid = false;
    }

    // Count slides and validate structure
    const sectionMatches = xmlContent.match(/<SECTION[^>]*>/g);
    if (!sectionMatches) {
      result.errors.push('No SECTION elements found');
      result.isValid = false;
      return result;
    }

    result.slideCount = sectionMatches.length;

    // Validate slide count
    if (result.slideCount !== expectedSlides) {
      result.errors.push(
        `Incorrect slide count: expected ${expectedSlides}, got ${result.slideCount}`
      );
      result.isValid = false;
    }

    // Validate each slide
    const slides = extractSlides(xmlContent);
    slides.forEach((slide, index) => {
      const slideValidation = validateSlide(slide, index + 1);
      
      if (!slideValidation.hasLayout) {
        result.errors.push(`Slide ${index + 1}: Missing layout attribute`);
        result.isValid = false;
      }

      if (!slideValidation.hasContent) {
        result.warnings.push(`Slide ${index + 1}: Minimal content detected`);
      }

      if (!slideValidation.hasImage) {
        result.warnings.push(`Slide ${index + 1}: No image queries found`);
      }

      // Track layout distribution
      if (slideValidation.layoutType) {
        result.layoutDistribution[slideValidation.layoutType] = 
          (result.layoutDistribution[slideValidation.layoutType] || 0) + 1;
      }
    });

    // Validate layout variety
    validateLayoutDistribution(result);

  } catch (error) {
    result.errors.push(`XML parsing error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    result.isValid = false;
  }

  return result;
}

/**
 * Validates individual slide content and structure
 */
function validateSlide(slideXML: string, slideNumber: number): SlideValidation {
  const validation: SlideValidation = {
    hasLayout: false,
    hasContent: false,
    hasImage: false,
    layoutType: null,
    contentComponents: []
  };

  // Check for layout attribute
  const layoutMatch = slideXML.match(/layout=["']([^"']+)["']/);
  if (layoutMatch && layoutMatch[1]) {
    validation.hasLayout = true;
    validation.layoutType = layoutMatch[1];
  }

  // Check for content components
  const componentTypes = ['COLUMNS', 'BULLETS', 'ICONS', 'CYCLE', 'ARROWS', 'TIMELINE', 'PYRAMID', 'STAIRCASE', 'CHART'];
  componentTypes.forEach(type => {
    if (slideXML.includes(`<${type}`)) {
      validation.contentComponents.push(type);
      validation.hasContent = true;
    }
  });

  // Check for images
  if (slideXML.includes('<IMG') || slideXML.includes('<ICON')) {
    validation.hasImage = true;
  }

  // Check for basic content elements
  if (slideXML.includes('<H1>') || slideXML.includes('<H2>') || slideXML.includes('<H3>')) {
    validation.hasContent = true;
  }

  return validation;
}

/**
 * Extracts individual slides from presentation XML
 */
function extractSlides(xmlContent: string): string[] {
  const slides: string[] = [];
  const sectionRegex = /<SECTION[^>]*>[\s\S]*?<\/SECTION>/g;
  let match;

  while ((match = sectionRegex.exec(xmlContent)) !== null) {
    slides.push(match[0]);
  }

  return slides;
}

/**
 * Validates layout distribution for visual variety
 */
function validateLayoutDistribution(result: ValidationResult): void {
  const totalSlides = result.slideCount;
  const layouts = result.layoutDistribution;

  // Check if all layout types are used
  const layoutTypes = ['left', 'right', 'vertical'];
  layoutTypes.forEach(type => {
    if (!layouts[type] || layouts[type] === 0) {
      result.warnings.push(`Layout type '${type}' not used in presentation`);
    }
  });

  // Check for layout balance (each type should be used at least once for presentations > 3 slides)
  if (totalSlides >= 3) {
    const minUsage = Math.floor(totalSlides / 3);
    layoutTypes.forEach(type => {
      if (layouts[type] && layouts[type] < minUsage && totalSlides > 6) {
        result.warnings.push(
          `Layout type '${type}' underused: ${layouts[type]} times (consider more variety)`
        );
      }
    });
  }
}

/**
 * Validates outline structure and content quality
 */
export function validateOutline(outlineText: string, expectedTopics: number): ValidationResult {
  const result: ValidationResult = {
    isValid: true,
    errors: [],
    warnings: [],
    slideCount: 0,
    layoutDistribution: {}
  };

  // Count main topics (# headers)
  const topicMatches = outlineText.match(/^# .+$/gm);
  const topicCount = topicMatches ? topicMatches.length : 0;

  result.slideCount = topicCount;

  if (topicCount !== expectedTopics) {
    result.errors.push(
      `Incorrect topic count: expected ${expectedTopics}, got ${topicCount}`
    );
    result.isValid = false;
  }

  // Validate bullet points format
  const bulletMatches = outlineText.match(/^- .+$/gm);
  if (!bulletMatches || bulletMatches.length === 0) {
    result.errors.push('No bullet points found in outline');
    result.isValid = false;
  }

  // Check bullet point distribution
  if (topicMatches && bulletMatches) {
    const avgBulletsPerTopic = bulletMatches.length / topicMatches.length;
    if (avgBulletsPerTopic < 2) {
      result.warnings.push('Topics may need more detailed bullet points');
    }
    if (avgBulletsPerTopic > 4) {
      result.warnings.push('Topics may have too many bullet points for effective presentation');
    }
  }

  // Check for empty sections
  const sections = outlineText.split(/^# /gm).filter(section => section.trim());
  sections.forEach((section, index) => {
    if (index > 0) { // Skip the part before first #
      const lines = section.trim().split('\n').filter(line => line.trim());
      if (lines.length < 3) { // Topic title + at least 2 bullets
        result.warnings.push(`Topic ${index}: May need more detailed content`);
      }
    }
  });

  return result;
}

/**
 * Generates improvement suggestions based on validation results
 */
export function generateImprovementSuggestions(validation: ValidationResult): string[] {
  const suggestions: string[] = [];

  if (validation.errors.length > 0) {
    suggestions.push('Critical errors found that must be fixed:');
    validation.errors.forEach(error => {
      suggestions.push(`  - ${error}`);
    });
  }

  if (validation.warnings.length > 0) {
    suggestions.push('Recommendations for improvement:');
    validation.warnings.forEach(warning => {
      suggestions.push(`  - ${warning}`);
    });
  }

  // Layout-specific suggestions
  const totalLayouts = Object.values(validation.layoutDistribution).reduce((sum, count) => sum + count, 0);
  if (totalLayouts > 0) {
    const layoutEntries = Object.entries(validation.layoutDistribution);
    const mostUsed = layoutEntries.reduce((max, [type, count]) => 
      count > max.count ? { type, count } : max, { type: '', count: 0 });
    
    if (mostUsed.count > totalLayouts * 0.6) {
      suggestions.push(`Consider using more variety - '${mostUsed.type}' layout is overused`);
    }
  }

  if (suggestions.length === 0) {
    suggestions.push('Presentation structure meets all quality standards!');
  }

  return suggestions;
}
