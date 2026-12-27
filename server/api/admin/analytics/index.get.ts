// Numbers for the Analytics screen: ?days=7|30|90 (anything else means 30).
import { getTraffic, cleanDays, RANGES } from '../../../utils/analyticsData'

export default defineEventHandler((event) => ({ ranges: RANGES, t: getTraffic(cleanDays(getQuery(event).days)) }))
