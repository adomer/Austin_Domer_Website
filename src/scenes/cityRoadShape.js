// The road out of town, in meters: how far it swings sideways and climbs at a distance of `z` ahead.
// street.py in the art source paints the street with the same numbers, so change both together.
const HORIZON = 0.353125
const FOCAL = 0.5
const EYE = 1.36

const swing = (z) => -0.0085 * Math.max(0, z - 13) ** 2 + 0.00009 * Math.max(0, z - 30) ** 3
const climb = (z) => (z < 40 ? 0.0034 * Math.max(0, z - 7) ** 2 : 3.7 + (z - 40) * 0.224)

/** Where a point `side` meters right of our lane and `height` above the road shows up, as fractions of the drawing's width, and the size of one meter there. */
export const toScreen = (side, z, height = 0) => [0.5 + ((side + swing(z)) / z) * FOCAL, HORIZON - ((climb(z) + height - EYE) / z) * FOCAL, FOCAL / z]
