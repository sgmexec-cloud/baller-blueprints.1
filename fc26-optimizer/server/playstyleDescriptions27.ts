export interface PlaystyleDescription {
  name: string;
  category: "Finishing" | "Passing" | "Defending" | "Ball Control" | "Physical" | "Goalkeeper";
  info: string;
  effect: string;
  effectPlus: string;
}

export const PLAYSTYLE_DESCRIPTIONS_27: PlaystyleDescription[] = [
  // Finishing
  {
    name: "Finesse Shot",
    category: "Finishing",
    info: "A player who is known to try and place the ball when shooting at goal.",
    effect: "Performs finesse shots faster with additional curve and improved accuracy.",
    effectPlus: "Performs finesse shots significantly faster with maximum curve and exceptional accuracy.",
  },
  {
    name: "Chip Shot",
    category: "Finishing",
    info: "A player who is known to often try to chip the goalkeeper when shooting at goal.",
    effect: "Performs chip shots faster and with greater accuracy.",
    effectPlus: "Performs chip shots more quickly with exceptional accuracy.",
  },
  {
    name: "Power Shot",
    category: "Finishing",
    info: "A player who is known for taking powerful shots from outside the box.",
    effect: "Performs power shots faster and with increased speed.",
    effectPlus: "Performs power shots much faster and with a significant increase in speed.",
  },
  {
    name: "Dead Ball",
    category: "Finishing",
    info: "A player who is known for being a specialist at taking set pieces.",
    effect: "Set pieces are delivered with increased speed, curve, and accuracy. Ball trajectory preview line is longer.",
    effectPlus: "Set pieces are delivered with exceptional speed, curve, and accuracy. Ball trajectory preview line is at maximum length.",
  },
  {
    name: "Precision Header",
    category: "Finishing",
    info: "An offensive player who is known for controlled and accurate headers, excelling in aerial battles rather than relying on raw power.",
    effect: "Performs headers with increased accuracy and power.",
    effectPlus: "Performs headers with greatly increased accuracy and power.",
  },
  {
    name: "Acrobatic",
    category: "Finishing",
    info: "A player who tends to perform acrobatic passes, clearances, and shots.",
    effect: "Performs volleys with improved accuracy and has access to acrobatic volley animations.",
    effectPlus: "Performs volleys with significant accuracy and has access to unique acrobatic volley animations.",
  },
  {
    name: "Low Driven Shot",
    category: "Finishing",
    info: "A player who can execute precise shots with increased shot accuracy.",
    effect: "Enhances low driven shots with increased accuracy, faster ball travel, and quicker shot execution.",
    effectPlus: "Enhances low driven shots with significantly enhanced accuracy, even faster ball travel, and quicker shot execution.",
  },
  {
    name: "Gamechanger",
    category: "Finishing",
    info: "A player who is known for extraordinary and unconventional finishes, excelling at creative and unpredictable shots.",
    effect: "Fancy and Trivela shots are performed with improved accuracy.",
    effectPlus: "Fancy and Trivela shots are performed with greatly improved accuracy.",
  },

  // Passing
  {
    name: "Incisive Pass",
    category: "Passing",
    info: "A player who is known for making defense-splitting passes for a teammate to run onto.",
    effect: "Through Passes are more accurate, Swerve Passes have more curve, and Precision Passes travel faster.",
    effectPlus: "Through Passes are far more accurate, Swerve Passes have maximum curve, and Precision Passes travel at top speed.",
  },
  {
    name: "Pinged Pass",
    category: "Passing",
    info: "A player who is known for making high speed ground passes.",
    effect: "Passes travel faster along the ground without impacting the trapping difficulty of the receiver.",
    effectPlus: "Passes travel much faster along the ground without impacting the trapping difficulty of the receiver.",
  },
  {
    name: "Long Ball Pass",
    category: "Passing",
    info: "A player who is known for performing lobbed long passes to teammates.",
    effect: "Lob and Lofted Through Passes are more accurate, travel faster, and are more difficult to intercept.",
    effectPlus: "Lob and Lofted Through Passes are even more accurate, travel faster than ever, and are far more difficult to intercept.",
  },
  {
    name: "Tiki Taka",
    category: "Passing",
    info: "A player who is known for making first-time accurate and short passes.",
    effect: "Executes difficult first-time Ground Passes with high accuracy, using backheels when appropriate. Short Ground Passes are highly accurate.",
    effectPlus: "Executes difficult first-time Ground Passes with even greater accuracy, using backheels when appropriate. Short Ground Passes are exceptionally accurate.",
  },
  {
    name: "Whipped Pass",
    category: "Passing",
    info: "A player who is known for making high-speed whipped crosses into the box.",
    effect: "All crosses are highly accurate, travel faster, and with more curve.",
    effectPlus: "All crosses are highly accurate, travel faster, and with more curve. Driven crosses have exceptional power.",
  },
  {
    name: "Inventive",
    category: "Passing",
    info: "A player who is known for creative passing and the ability to perform clever, unpredictable combinations.",
    effect: "Fancy and Trivela passes are performed with improved accuracy.",
    effectPlus: "Fancy and Trivela passes are performed with greatly improved accuracy.",
  },

  // Defending
  {
    name: "Jockey",
    category: "Defending",
    info: "A player who is known for being successful in 1v1 situations.",
    effect: "Increased max speed of Sprint Jockey and improved transition speed from jockey to sprint.",
    effectPlus: "Increased max speed of Sprint Jockey and greatly improved transition speed from jockey to sprint.",
  },
  {
    name: "Block",
    category: "Defending",
    info: "A player who is known for performing elastic and overreaching blocks.",
    effect: "Increased reach when performing blocks and improved ability to make a successful block.",
    effectPlus: "Even greater reach when performing blocks and improved ability to make a successful block.",
  },
  {
    name: "Intercept",
    category: "Defending",
    info: "A player who is known for performing interceptions and keeping ball possession.",
    effect: "Increased reach and improved chances of retaining possession when performing interceptions.",
    effectPlus: "Even greater reach and improved chances of retaining possession when performing interceptions.",
  },
  {
    name: "Anticipate",
    category: "Defending",
    info: "A player who is known for having a high success rate getting ball possession on tackles with a low fouling rate.",
    effect: "Improved standing tackle success and stops the ball directly at their feet when performing a standing tackle.",
    effectPlus: "Significantly improved standing tackle success and stops the ball directly at their feet when performing a standing tackle.",
  },
  {
    name: "Slide Tackle",
    category: "Defending",
    info: "A player who is known for often performing slide tackles.",
    effect: "Grants the ability to stop the ball directly at their feet when performing a slide tackle.",
    effectPlus: "Greatly improved slide tackle coverage and stops the ball directly at their feet when performing a slide tackle.",
  },
  {
    name: "Aerial Fortress",
    category: "Defending",
    info: "A defensive player who is known for dominating aerial battles in defensive situations.",
    effect: "Performs higher jumps and has increased physical presence before and during defensive aerial duels.",
    effectPlus: "Performs even higher jumps and has greatly increased physical presence before and during defensive aerial duels.",
  },

  // Ball Control
  {
    name: "Technical",
    category: "Ball Control",
    info: "A player who regularly tries to beat an opponent by using technical dribbling ability with little to no skill moves or physical contact.",
    effect: "Reaches a higher speed during Controlled Sprint and performs wide turns while dribbling with more precision.",
    effectPlus: "Reaches even higher speed during Controlled Sprint and performs wide turns while dribbling with greater precision.",
  },
  {
    name: "Rapid",
    category: "Ball Control",
    info: "A player who uses speed and knocks the ball ahead of their opponent to beat them whilst dribbling.",
    effect: "Reaches a higher sprint speed while dribbling and has reduced error when sprinting or performing knock-ons.",
    effectPlus: "Reaches even higher sprint speed while dribbling and has greatly reduced error when sprinting or performing knock-ons.",
  },
  {
    name: "First Touch",
    category: "Ball Control",
    info: "A player who is known for accurate first touch control in difficult situations.",
    effect: "Reduced error when trapping the ball and transitions to dribbling faster with greater control.",
    effectPlus: "Minimal error when trapping the ball and transitions to dribbling much faster with greater control.",
  },
  {
    name: "Trickster",
    category: "Ball Control",
    info: "A player who is known for being able to perform skill moves in 1v1 situations.",
    effect: "Grants the ability to perform unique flick Skill Moves.",
    effectPlus: "Grants unique ground and flick Skill Moves and is significantly more agile when strafe dribbling.",
  },
  {
    name: "Press Proven",
    category: "Ball Control",
    info: "A player who is known for keeping ball possession under physical pressure from the opponent.",
    effect: "Keeps close control while dribbling at jog speed and shields the ball more effectively from stronger opponents.",
    effectPlus: "Keeps exceptionally close control while dribbling at jog speed and shields the ball much more effectively from stronger opponents.",
  },

  // Physical
  {
    name: "Quick Step",
    category: "Physical",
    info: "A player who has a quick burst of speed when accelerating on and off the ball.",
    effect: "Accelerates faster during Explosive Sprint.",
    effectPlus: "Accelerates significantly faster during Explosive Sprint.",
  },
  {
    name: "Relentless",
    category: "Physical",
    info: "A player who covers a greater area of the field compared to other players in the same position.",
    effect: "Reduces fatigue loss during play and increases fatigue recovery during halftime.",
    effectPlus: "Greatly reduces fatigue effects on attributes, reactions, and defensive awareness, with significantly faster halftime recovery.",
  },
  {
    name: "Long Throw",
    category: "Physical",
    info: "A player who throws the ball further than the average player.",
    effect: "Performs throw-ins with increased power to cover a greater distance.",
    effectPlus: "Performs throw-ins with more power to cover maximum distance.",
  },
  {
    name: "Bruiser",
    category: "Physical",
    info: "A player who wins possession by physical imposition.",
    effect: "Greater strength when performing physical tackles.",
    effectPlus: "Even greater strength when performing physical tackles.",
  },
  {
    name: "Enforcer",
    category: "Physical",
    info: "A physical attacker who controls the ball through shielding and initiating contact while dribbling.",
    effect: "Performs dribble Shoulder Challenges and Shielding with increased effectiveness.",
    effectPlus: "Performs dribble Shoulder Challenges and Shielding with greatly increased effectiveness.",
  },

  // Goalkeeper
  {
    name: "Far Throw",
    category: "Goalkeeper",
    info: "Goalkeeper can target players further away with thrown passes.",
    effect: "BAG players have increased reach and handling closer to the end of the match.",
    effectPlus: "BAG players have greatly increased reach and handling closer to the end of the match.",
  },
  {
    name: "Footwork",
    category: "Goalkeeper",
    info: "Goalkeeper performs saves with their feet more frequently.",
    effect: "BAG players have increased reactions and speed in 1-on-1 situations.",
    effectPlus: "BAG players have greatly increased reactions and speed in 1-on-1 situations.",
  },
  {
    name: "Cross Claimer",
    category: "Goalkeeper",
    info: "Goalkeeper tries to intercept crosses if they can get to them slightly before the opponent.",
    effect: "BAG players have increased reflexes and reactions during opposing set pieces.",
    effectPlus: "BAG players have significantly increased reflexes and reactions during opposing set pieces.",
  },
  {
    name: "Rush Out",
    category: "Goalkeeper",
    info: "Goalkeeper is more aggressive when coming out of the box to gather over-the-top or long through balls.",
    effect: "BAG players have increased speed when running.",
    effectPlus: "BAG players have greatly increased speed when running.",
  },
  {
    name: "Far Reach",
    category: "Goalkeeper",
    info: "BAG exclusive goalkeeper PlayStyle for long-range shots.",
    effect: "More effective at saving shots from outside the box with increased reach and jumping.",
    effectPlus: "Significantly more effective at saving shots from outside the box with greatly increased reach and jumping.",
  },
  {
    name: "Deflector",
    category: "Goalkeeper",
    info: "A goalkeeper who is known for having great deflection control to safer spaces.",
    effect: "Performs deflection saves into safer areas with increased ball speed control.",
    effectPlus: "Performs deflection saves into safer areas or towards free teammates with greater ball speed control.",
  },
];

/** Compact lookup map keyed by lowercase PlayStyle name */
export const PLAYSTYLE_DESCRIPTIONS_MAP: Record<string, PlaystyleDescription> = Object.fromEntries(
  PLAYSTYLE_DESCRIPTIONS_27.map((p) => [p.name.toLowerCase(), p])
);

/**
 * Compact prompt block for Stage 2 AI Scout.
 * Drops the redundant PlayStyle+ sentence to keep token usage lean.
 */
export function getPlaystyleDescriptionsPromptBlock(): string {
  const categories = ["Finishing", "Passing", "Defending", "Ball Control", "Physical", "Goalkeeper"] as const;
  return categories
    .map((cat) => {
      const items = PLAYSTYLE_DESCRIPTIONS_27
        .filter((p) => p.category === cat)
        .map((p) => `- ${p.name}: ${p.info} (${p.effect})`)
        .join("\n");
      return `[${cat}]\n${items}`;
    })
    .join("\n\n");
}
