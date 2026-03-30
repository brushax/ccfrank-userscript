import { injectStyle } from "./env/style";
import { runMatchedSite } from "./sites";
import filterCss from "./styles/filter.css?inline";
import rankCss from "./styles/rank.css?inline";

export function bootstrap(): string | null {
  injectStyle(rankCss);
  injectStyle(filterCss);
  return runMatchedSite();
}

bootstrap();
