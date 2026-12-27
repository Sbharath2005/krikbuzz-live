export function calculateDelivery(input) {
    const { batterRuns, extraType, extraRuns, wicket } = input;
    if (!Number.isInteger(batterRuns) ||
        !Number.isInteger(extraRuns) ||
        batterRuns < 0 ||
        extraRuns < 0) {
        throw new Error("Runs must be non-negative integers");
    }
    if (batterRuns > 0 && ["wide", "bye", "leg_bye"].includes(extraType ?? "")) {
        throw new Error("Invalid batter runs for this extra type");
    }
    if (extraType === "wide" && extraRuns < 1) {
        throw new Error("A wide must add at least one extra run");
    }
    if (extraType === "no_ball" && extraRuns < 1) {
        throw new Error("A no-ball must add at least one extra run");
    }
    if (extraType === "bye" ||
        extraType === "leg_bye") {
        if (extraRuns < 1) {
            throw new Error("Bye and leg-bye must add at least one run");
        }
    }
    const totalRuns = batterRuns + extraRuns;
    const legalBall = extraType !== "wide" &&
        extraType !== "no_ball";
    return {
        batterRuns,
        extraRuns,
        totalRuns,
        wicket,
        legalBall
    };
}
export function calculateRunRate(totalRuns, legalBalls) {
    if (legalBalls === 0) {
        return 0;
    }
    return Number((totalRuns / (legalBalls / 6)).toFixed(2));
}
export function formatOvers(legalBalls) {
    const overs = Math.floor(legalBalls / 6);
    const balls = legalBalls % 6;
    return `${overs}.${balls}`;
}
