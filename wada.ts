// dangerous, self-harm and diet/weight-loss challenges are not allowed
const UNSAFE = /(diet|calorie|weight|wajan|vajan|fat ?loss|\bslim|patla|fasting|starv|skip(ping)? (meal|food|breakfast|lunch|dinner)|bhookh?a|khana (nahi|band|chhod)|no (food|sleep|water)|\bkg\b|\bbmi\b|waist|abs\b|stunt|choke|blackout|fire ?challenge|salt ?challenge|suicide|self.?harm|cut(ting)? (myself|wrist)|drunk|alcohol|sharab|drug|\bbet(ting)?\b|gambl|speeding|\btrain\b|rooftop|वजन|डाइट|भूखा|खाना (नहीं|बंद)|शराब)/i;
export const unsafeWada = (t: string) => UNSAFE.test(t);
