import type { SvgIconComponent } from '@mui/icons-material';
import AccountBalanceRounded from '@mui/icons-material/AccountBalanceRounded';
import BusinessRounded from '@mui/icons-material/BusinessRounded';
import CancelRounded from '@mui/icons-material/CancelRounded';
import CelebrationRounded from '@mui/icons-material/CelebrationRounded';
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded';
import Diversity3Rounded from '@mui/icons-material/Diversity3Rounded';
import GroupsRounded from '@mui/icons-material/GroupsRounded';
import HourglassTopRounded from '@mui/icons-material/HourglassTopRounded';
import LocalLibraryRounded from '@mui/icons-material/LocalLibraryRounded';
import MuseumRounded from '@mui/icons-material/MuseumRounded';
import PlaceRounded from '@mui/icons-material/PlaceRounded';
import SendRounded from '@mui/icons-material/SendRounded';
import SportsSoccerRounded from '@mui/icons-material/SportsSoccerRounded';
import TheaterComedyRounded from '@mui/icons-material/TheaterComedyRounded';
import { BRAND } from './palette';

export interface IconVisual {
  icon: SvgIconComponent;
  color: string;
}

/**
 * Fixed categorical color assignment for support domains, in the domains'
 * seeded sortOrder — never reassigned per render, never cycled/generated.
 * Colors span the full brand family (blue/turquoise/purple/orange/pink);
 * icon shape + the label next to it (never color alone) carry the actual
 * disambiguation, so a vivid, varied palette doesn't hurt usability here.
 * A domain code added later without a visual falls back to a neutral icon.
 */
const DOMAIN_VISUALS: Record<string, IconVisual> = {
  CULTURE: { icon: TheaterComedyRounded, color: BRAND.blue.main },
  SPORT: { icon: SportsSoccerRounded, color: BRAND.turquoise.main },
  MUSEUMS: { icon: MuseumRounded, color: BRAND.purple.main },
  LIBRARIES: { icon: LocalLibraryRounded, color: BRAND.orange.main },
  CULTURAL_EVENTS: { icon: CelebrationRounded, color: BRAND.pink.main },
};
const FALLBACK_DOMAIN_VISUAL: IconVisual = { icon: TheaterComedyRounded, color: '#898781' };

export function getDomainVisual(code: string): IconVisual {
  return DOMAIN_VISUALS[code] ?? FALLBACK_DOMAIN_VISUAL;
}

/** Organization-type icons get a lighter tint from the same brand family — distinct from domain icons by shape, not by competing for the same hues. */
const ORGANIZATION_TYPE_VISUALS: Record<string, IconVisual> = {
  NPO: { icon: GroupsRounded, color: BRAND.turquoise.dark },
  LOCAL_AUTHORITY: { icon: AccountBalanceRounded, color: BRAND.blue.dark },
  SOCIETY: { icon: Diversity3Rounded, color: BRAND.purple.dark },
  CULTURAL_INSTITUTION: { icon: BusinessRounded, color: BRAND.indigo.dark },
};
const FALLBACK_ORG_TYPE_VISUAL: IconVisual = { icon: BusinessRounded, color: '#5b5b76' };

export function getOrganizationTypeVisual(code: string): IconVisual {
  return ORGANIZATION_TYPE_VISUALS[code] ?? FALLBACK_ORG_TYPE_VISUAL;
}

export function getOrganizationTypeIcon(code: string): SvgIconComponent {
  return getOrganizationTypeVisual(code).icon;
}

export const DistrictIcon: SvgIconComponent = PlaceRounded;

/**
 * Status colors use the brand family too (not semantic red/green) — icon
 * shape (send / hourglass / check / cancel) carries the actual meaning,
 * color is brand reinforcement. Plain hex (not MUI's `color` chip enum) so
 * StatusChip renders a soft tonal chip — tinted background + colored
 * text/icon — instead of a solid saturated fill.
 */
const STATUS_VISUALS: Record<string, IconVisual> = {
  SUBMITTED: { icon: SendRounded, color: BRAND.turquoise.dark },
  UNDER_REVIEW: { icon: HourglassTopRounded, color: BRAND.orange.dark },
  APPROVED: { icon: CheckCircleRounded, color: BRAND.purple.main },
  REJECTED: { icon: CancelRounded, color: BRAND.pink.dark },
};
const FALLBACK_STATUS_VISUAL: IconVisual = { icon: HourglassTopRounded, color: '#5b5b76' };

export function getStatusVisual(code: string): IconVisual {
  return STATUS_VISUALS[code] ?? FALLBACK_STATUS_VISUAL;
}
