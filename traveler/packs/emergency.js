// Emergency numbers, only where an official source confirmed them (checked Dec 24, 2026).
// A country that isn't here shows "Look it up first", never a guess. To add one: confirm it on an official page and note the page.
//   112, all 27 EU countries, any service: digital-strategy.ec.europa.eu/en/policies/112
//   Switzerland: ch.ch emergencies page. Liechtenstein: landespolizei.li. Iceland: 112.is
//   Norway: politiet.no (112), helsenorge.no (113). UK: gov.uk (999)
//   US: 911.gov. Canada: Parks Canada; the CRTC says some remote areas have no 911. Mexico: gov.uk travel advice, Tamaulipas state
//   Australia: infrastructure.gov.au. New Zealand: police.govt.nz. Japan: Tokyo police
const EU = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE".split(" ");
const N = { CH: "112", LI: "112", IS: "112", NO: "112 police, 113 ambulance", GB: "999", US: "911", CA: "911", MX: "911", AU: "000", NZ: "111", JP: "110 police, 119 ambulance" };
export const emergency = cc => N[cc] || (EU.includes(cc) ? "112" : "");
export const emergencyTip = cc => cc === "CA" ? "Some remote areas have no 911. Ask locally before you head out." : N[cc] || EU.includes(cc) ? "" : "This app doesn't have a confirmed number for this country. Save the local one before you go.";
