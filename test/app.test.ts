import app from "../src/app.ts";
import { pool } from "../db/db.ts";
import { afterAll, assert, assertType, describe, expect, test} from "vitest";
import request from "supertest"
import type { Tenses, VerbResult, tenseNames } from "../shared/types.ts";

interface TestVerb {
    verb: string,
    verbHiragana: string,
    verbRomaji: string,
    tenses: Tenses
}

// empty tense declaration for copy-paste: {tenses: { verb: "", verbHiragana: "", verbRomaji: "" }, error: null},

// godan verbs - 1 of every ending
const ruVerb: TestVerb = {
    verb: "走る",
    verbHiragana: "はしる",
    verbRomaji: "hashiru",
    tenses: {
        past: { tenses: { verb: "走った", verbHiragana: "はしった", verbRomaji: "hashitta" }, error: null },
        negative: { tenses: { verb: "走らない", verbHiragana: "はしらない", verbRomaji: "hashiranai" }, error: null },
        pastNegative: { tenses: { verb: "走らなかった", verbHiragana: "はしらなかった", verbRomaji: "hashiranakatta" }, error: null },
        te: {tenses: { verb: "走って", verbHiragana: "はしって", verbRomaji: "hashitte" }, error: null},
        negativeTe: {tenses: { verb: "走らなくて", verbHiragana: "はしらなくて", verbRomaji: "hashiranakute" }, error: null},
        volitional: {tenses: { verb: "走ろう", verbHiragana: "はしろう", verbRomaji: "hashirou" }, error: null},
        politePresent: {tenses: { verb: "走ります", verbHiragana: "はしります", verbRomaji: "hashirimasu" }, error: null},
        politePast: {tenses: { verb: "走りました", verbHiragana: "はしりました", verbRomaji: "hashirimashita" }, error: null},
        politeNegative: {tenses: { verb: "走りません", verbHiragana: "はしりません", verbRomaji: "hashirimasen" }, error: null},
        politePastNegative: {tenses: { verb: "走りませんでした", verbHiragana: "はしりませんでした", verbRomaji: "hashirimasendeshita" }, error: null},
        politeVolitional: {tenses: { verb: "走りましょう", verbHiragana: "はしりましょう", verbRomaji: "hashirimashou" }, error: null},
        tai: {tenses: { verb: "走りたい", verbHiragana: "はしりたい", verbRomaji: "hashiritai" }, error: null},
        causative: {tenses: { verb: "走らせる", verbHiragana: "はしらせる", verbRomaji: "hashiraseru" }, error: null},
        passive: {tenses: { verb: "走られる", verbHiragana: "はしられる", verbRomaji: "hashirareru" }, error: null},
        command: {tenses: { verb: "走れ", verbHiragana: "はしれ", verbRomaji: "hashire" }, error: null},
        potential: {tenses: { verb: "走れる", verbHiragana: "はしれる", verbRomaji: "hashireru" }, error: null},
        conditional: {tenses: { verb: "走れば", verbHiragana: "はしれば", verbRomaji: "hashireba" }, error: null},
    }
}
const uVerb: TestVerb = {
    verb: "言う",
    verbHiragana: "いう",
    verbRomaji: "iu",
    tenses: {
        past: {tenses: { verb: "言った", verbHiragana: "いった", verbRomaji: "itta" }, error: null},
        negative: {tenses: { verb: "言わない", verbHiragana: "いわない", verbRomaji: "iwanai" }, error: null},
        pastNegative: {tenses: { verb: "言わなかった", verbHiragana: "いわなかった", verbRomaji: "iwanakatta" }, error: null},
        te: {tenses: { verb: "言って", verbHiragana: "いって", verbRomaji: "itte" }, error: null},
        negativeTe: {tenses: { verb: "言わなくて", verbHiragana: "いわなくて", verbRomaji: "iwanakute" }, error: null},
        volitional: {tenses: { verb: "言おう", verbHiragana: "いおう", verbRomaji: "iou" }, error: null},
        politePresent: {tenses: { verb: "言います", verbHiragana: "いいます", verbRomaji: "iimasu" }, error: null},
        politePast: {tenses: { verb: "言いました", verbHiragana: "いいました", verbRomaji: "iimashita" }, error: null},
        politeNegative: {tenses: { verb: "言いません", verbHiragana: "いいません", verbRomaji: "iimasen" }, error: null},
        politePastNegative: {tenses: { verb: "言いませんでした", verbHiragana: "いいませんでした", verbRomaji: "iimasendeshita" }, error: null},
        politeVolitional: {tenses: { verb: "言いましょう", verbHiragana: "いいましょう", verbRomaji: "iimashou" }, error: null},
        tai: {tenses: { verb: "言いたい", verbHiragana: "いいたい", verbRomaji: "iitai" }, error: null},
        causative: {tenses: { verb: "言わせる", verbHiragana: "いわせる", verbRomaji: "iwaseru" }, error: null},
        passive: {tenses: { verb: "言われる", verbHiragana: "いわれる", verbRomaji: "iwareru" }, error: null},
        command: {tenses: { verb: "言え", verbHiragana: "いえ", verbRomaji: "ie" }, error: null},
        potential: {tenses: { verb: "言える", verbHiragana: "いえる", verbRomaji: "ieru" }, error: null},
        conditional: {tenses: { verb: "言えば", verbHiragana: "いえば", verbRomaji: "ieba" }, error: null},
    }
};
const tsuVerb: TestVerb = {
    verb: "待つ",
    verbHiragana: "まつ",
    verbRomaji: "matsu",
    tenses: {
        past: {tenses: { verb: "待った", verbHiragana: "まった", verbRomaji: "matta" }, error: null},
        negative: {tenses: { verb: "待たない", verbHiragana: "またない", verbRomaji: "matanai" }, error: null},
        pastNegative: {tenses: { verb: "待たなかった", verbHiragana: "またなかった", verbRomaji: "matanakatta" }, error: null},
        te: {tenses: { verb: "待って", verbHiragana: "まって", verbRomaji: "matte" }, error: null},
        negativeTe: {tenses: { verb: "待たなくて", verbHiragana: "またなくて", verbRomaji: "matanakute" }, error: null},
        volitional: {tenses: { verb: "待とう", verbHiragana: "まとう", verbRomaji: "matou" }, error: null},
        politePresent: {tenses: { verb: "待ちます", verbHiragana: "まちます", verbRomaji: "machimasu" }, error: null},
        politePast: {tenses: { verb: "待ちました", verbHiragana: "まちました", verbRomaji: "machimashita" }, error: null},
        politeNegative: {tenses: { verb: "待ちません", verbHiragana: "まちません", verbRomaji: "machimasen" }, error: null},
        politePastNegative: {tenses: { verb: "待ちませんでした", verbHiragana: "まちませんでした", verbRomaji: "machimasendeshita" }, error: null},
        politeVolitional: {tenses: { verb: "待ちましょう", verbHiragana: "まちましょう", verbRomaji: "machimashou" }, error: null},
        tai: {tenses: { verb: "待ちたい", verbHiragana: "まちたい", verbRomaji: "machitai" }, error: null},
        causative: {tenses: { verb: "待たせる", verbHiragana: "またせる", verbRomaji: "mataseru" }, error: null},
        passive: {tenses: { verb: "待たれる", verbHiragana: "またれる", verbRomaji: "matareru" }, error: null},
        command: {tenses: { verb: "待て", verbHiragana: "まて", verbRomaji: "mate" }, error: null},
        potential: {tenses: { verb: "待てる", verbHiragana: "まてる", verbRomaji: "materu" }, error: null},
        conditional: {tenses: { verb: "待てば", verbHiragana: "まてば", verbRomaji: "mateba" }, error: null},
    }
};
const guVerb: TestVerb = {
    verb: "泳ぐ",
    verbHiragana: "およぐ",
    verbRomaji: "oyogu",
    tenses: {
        past: {tenses: { verb: "泳いだ", verbHiragana: "およいだ", verbRomaji: "oyoida" }, error: null},
        negative: {tenses: { verb: "泳がない", verbHiragana: "およがない", verbRomaji: "oyoganai" }, error: null},
        pastNegative: {tenses: { verb: "泳がなかった", verbHiragana: "およがなかった", verbRomaji: "oyoganakatta" }, error: null},
        te: {tenses: { verb: "泳いで", verbHiragana: "およいで", verbRomaji: "oyoide" }, error: null},
        negativeTe: {tenses: { verb: "泳がなくて", verbHiragana: "およがなくて", verbRomaji: "oyoganakute" }, error: null},
        volitional: {tenses: { verb: "泳ごう", verbHiragana: "およごう", verbRomaji: "oyogou" }, error: null},
        politePresent: {tenses: { verb: "泳ぎます", verbHiragana: "およぎます", verbRomaji: "oyogimasu" }, error: null},
        politePast: {tenses: { verb: "泳ぎました", verbHiragana: "およぎました", verbRomaji: "oyogimashita" }, error: null},
        politeNegative: {tenses: { verb: "泳ぎません", verbHiragana: "およぎません", verbRomaji: "oyogimasen" }, error: null},
        politePastNegative: {tenses: { verb: "泳ぎませんでした", verbHiragana: "およぎませんでした", verbRomaji: "oyogimasendeshita" }, error: null},
        politeVolitional: {tenses: { verb: "泳ぎましょう", verbHiragana: "およぎましょう", verbRomaji: "oyogimashou" }, error: null},
        tai: {tenses: { verb: "泳ぎたい", verbHiragana: "およぎたい", verbRomaji: "oyogitai" }, error: null},
        causative: {tenses: { verb: "泳がせる", verbHiragana: "およがせる", verbRomaji: "oyogaseru" }, error: null},
        passive: {tenses: { verb: "泳がれる", verbHiragana: "およがれる", verbRomaji: "oyogareru" }, error: null},
        command: {tenses: { verb: "泳げ", verbHiragana: "およげ", verbRomaji: "oyoge" }, error: null},
        potential: {tenses: { verb: "泳げる", verbHiragana: "およげる", verbRomaji: "oyogeru" }, error: null},
        conditional: {tenses: { verb: "泳げば", verbHiragana: "およげば", verbRomaji: "oyogeba" }, error: null},
    }
};
const kuVerb: TestVerb = {
    verb: "書く",
    verbHiragana: "かく",
    verbRomaji: "kaku",
    tenses: {
        past: {tenses: { verb: "書いた", verbHiragana: "かいた", verbRomaji: "kaita" }, error: null},
        negative: {tenses: { verb: "書かない", verbHiragana: "かかない", verbRomaji: "kakanai" }, error: null},
        pastNegative: {tenses: { verb: "書かなかった", verbHiragana: "かかなかった", verbRomaji: "kakanakatta" }, error: null},
        te: {tenses: { verb: "書いて", verbHiragana: "かいて", verbRomaji: "kaite" }, error: null},
        negativeTe: {tenses: { verb: "書かなくて", verbHiragana: "かかなくて", verbRomaji: "kakanakute" }, error: null},
        volitional: {tenses: { verb: "書こう", verbHiragana: "かこう", verbRomaji: "kakou" }, error: null},
        politePresent: {tenses: { verb: "書きます", verbHiragana: "かきます", verbRomaji: "kakimasu" }, error: null},
        politePast: {tenses: { verb: "書きました", verbHiragana: "かきました", verbRomaji: "kakimashita" }, error: null},
        politeNegative: {tenses: { verb: "書きません", verbHiragana: "かきません", verbRomaji: "kakimasen" }, error: null},
        politePastNegative: {tenses: { verb: "書きませんでした", verbHiragana: "かきませんでした", verbRomaji: "kakimasendeshita" }, error: null},
        politeVolitional: {tenses: { verb: "書きましょう", verbHiragana: "かきましょう", verbRomaji: "kakimashou" }, error: null},
        tai: {tenses: { verb: "書きたい", verbHiragana: "かきたい", verbRomaji: "kakitai" }, error: null},
        causative: {tenses: { verb: "書かせる", verbHiragana: "かかせる", verbRomaji: "kakaseru" }, error: null},
        passive: {tenses: { verb: "書かれる", verbHiragana: "かかれる", verbRomaji: "kakareru" }, error: null},
        command: {tenses: { verb: "書け", verbHiragana: "かけ", verbRomaji: "kake" }, error: null},
        potential: {tenses: { verb: "書ける", verbHiragana: "かける", verbRomaji: "kakeru" }, error: null},
        conditional: {tenses: { verb: "書けば", verbHiragana: "かけば", verbRomaji: "kakeba" }, error: null},
    }
};
const suVerb: TestVerb = {
    verb: "落とす",
    verbHiragana: "おとす",
    verbRomaji: "otosu",
    tenses: {
        past: {tenses: { verb: "落とした", verbHiragana: "おとした", verbRomaji: "otoshita" }, error: null},
        negative: {tenses: { verb: "落とさない", verbHiragana: "おとさない", verbRomaji: "otosanai" }, error: null},
        pastNegative: {tenses: { verb: "落とさなかった", verbHiragana: "おとさなかった", verbRomaji: "otosanakatta" }, error: null},
        te: {tenses: { verb: "落として", verbHiragana: "おとして", verbRomaji: "otoshite" }, error: null},
        negativeTe: {tenses: { verb: "落とさなくて", verbHiragana: "おとさなくて", verbRomaji: "otosanakute" }, error: null},
        volitional: {tenses: { verb: "落とそう", verbHiragana: "おとそう", verbRomaji: "otosou" }, error: null},
        politePresent: {tenses: { verb: "落とします", verbHiragana: "おとします", verbRomaji: "otoshimasu" }, error: null},
        politePast: {tenses: { verb: "落としました", verbHiragana: "おとしました", verbRomaji: "otoshimashita" }, error: null},
        politeNegative: {tenses: { verb: "落としません", verbHiragana: "おとしません", verbRomaji: "otoshimasen" }, error: null},
        politePastNegative: {tenses: { verb: "落としませんでした", verbHiragana: "おとしませんでした", verbRomaji: "otoshimasendeshita" }, error: null},
        politeVolitional: {tenses: { verb: "落としましょう", verbHiragana: "おとしましょう", verbRomaji: "otoshimashou" }, error: null},
        tai: {tenses: { verb: "落としたい", verbHiragana: "おとしたい", verbRomaji: "otoshitai" }, error: null},
        causative: {tenses: { verb: "落とさせる", verbHiragana: "おとさせる", verbRomaji: "otosaseru" }, error: null},
        passive: {tenses: { verb: "落とされる", verbHiragana: "おとされる", verbRomaji: "otosareru" }, error: null},
        command: {tenses: { verb: "落とせ", verbHiragana: "おとせ", verbRomaji: "otose" }, error: null},
        potential: {tenses: { verb: "落とせる", verbHiragana: "おとせる", verbRomaji: "otoseru" }, error: null},
        conditional: {tenses: { verb: "落とせば", verbHiragana: "おとせば", verbRomaji: "otoseba" }, error: null},
    }
};
const muVerb: TestVerb = {
    verb: "読む",
    verbHiragana: "よむ",
    verbRomaji: "yomu",
    tenses: {
        past: {tenses: { verb: "読んだ", verbHiragana: "よんだ", verbRomaji: "yonda" }, error: null},
        negative: {tenses: { verb: "読まない", verbHiragana: "よまない", verbRomaji: "yomanai" }, error: null},
        pastNegative: {tenses: { verb: "読まなかった", verbHiragana: "よまなかった", verbRomaji: "yomanakatta" }, error: null},
        te: {tenses: { verb: "読んで", verbHiragana: "よんで", verbRomaji: "yonde" }, error: null},
        negativeTe: {tenses: { verb: "読まなくて", verbHiragana: "よまなくて", verbRomaji: "yomanakute" }, error: null},
        volitional: {tenses: { verb: "読もう", verbHiragana: "よもう", verbRomaji: "yomou" }, error: null},
        politePresent: {tenses: { verb: "読みます", verbHiragana: "よみます", verbRomaji: "yomimasu" }, error: null},
        politePast: {tenses: { verb: "読みました", verbHiragana: "よみました", verbRomaji: "yomimashita" }, error: null},
        politeNegative: {tenses: { verb: "読みません", verbHiragana: "よみません", verbRomaji: "yomimasen" }, error: null},
        politePastNegative: {tenses: { verb: "読みませんでした", verbHiragana: "よみませんでした", verbRomaji: "yomimasendeshita" }, error: null},
        politeVolitional: {tenses: { verb: "読みましょう", verbHiragana: "よみましょう", verbRomaji: "yomimashou" }, error: null},
        tai: {tenses: { verb: "読みたい", verbHiragana: "よみたい", verbRomaji: "yomitai" }, error: null},
        causative: {tenses: { verb: "読ませる", verbHiragana: "よませる", verbRomaji: "yomaseru" }, error: null},
        passive: {tenses: { verb: "読まれる", verbHiragana: "よまれる", verbRomaji: "yomareru" }, error: null},
        command: {tenses: { verb: "読め", verbHiragana: "よめ", verbRomaji: "yome" }, error: null},
        potential: {tenses: { verb: "読める", verbHiragana: "よめる", verbRomaji: "yomeru" }, error: null},
        conditional: {tenses: { verb: "読めば", verbHiragana: "よめば", verbRomaji: "yomeba" }, error: null},
    }
};

const buVerb: TestVerb = {
    verb: "学ぶ",
    verbHiragana: "まなぶ",
    verbRomaji: "manabu",
    tenses: {
        past: {tenses: { verb: "学んだ", verbHiragana: "まなんだ", verbRomaji: "mananda" }, error: null},
        negative: {tenses: { verb: "学ばない", verbHiragana: "まなばない", verbRomaji: "manabanai" }, error: null},
        pastNegative: {tenses: { verb: "学ばなかった", verbHiragana: "まなばなかった", verbRomaji: "manabanakatta" }, error: null},
        te: {tenses: { verb: "学んで", verbHiragana: "まなんで", verbRomaji: "manande" }, error: null},
        negativeTe: {tenses: { verb: "学ばなくて", verbHiragana: "まなばなくて", verbRomaji: "manabanakute" }, error: null},
        volitional: {tenses: { verb: "学ぼう", verbHiragana: "まなぼう", verbRomaji: "manabou" }, error: null},
        politePresent: {tenses: { verb: "学びます", verbHiragana: "まなびます", verbRomaji: "manabimasu" }, error: null},
        politePast: {tenses: { verb: "学びました", verbHiragana: "まなびました", verbRomaji: "manabimashita" }, error: null},
        politeNegative: {tenses: { verb: "学びません", verbHiragana: "まなびません", verbRomaji: "manabimasen" }, error: null},
        politePastNegative: {tenses: { verb: "学びませんでした", verbHiragana: "まなびませんでした", verbRomaji: "manabimasendeshita" }, error: null},
        politeVolitional: {tenses: { verb: "学びましょう", verbHiragana: "まなびましょう", verbRomaji: "manabimashou" }, error: null},
        tai: {tenses: { verb: "学びたい", verbHiragana: "まなびたい", verbRomaji: "manabitai" }, error: null},
        causative: {tenses: { verb: "学ばせる", verbHiragana: "まなばせる", verbRomaji: "manabaseru" }, error: null},
        passive: {tenses: { verb: "学ばれる", verbHiragana: "まなばれる", verbRomaji: "manabareru" }, error: null},
        command: {tenses: { verb: "学べ", verbHiragana: "まなべ", verbRomaji: "manabe" }, error: null},
        potential: {tenses: { verb: "学べる", verbHiragana: "まなべる", verbRomaji: "manaberu" }, error: null},
        conditional: {tenses: { verb: "学べば", verbHiragana: "まなべば", verbRomaji: "manabeba" }, error: null},
    }
};

const nuVerb: TestVerb = {
    verb: "死ぬ",
    verbHiragana: "しぬ",
    verbRomaji: "shinu",
    tenses: {
        past: {tenses: { verb: "死んだ", verbHiragana: "しんだ", verbRomaji: "shinda" }, error: null},
        negative: {tenses: { verb: "死なない", verbHiragana: "しなない", verbRomaji: "shinanai" }, error: null},
        pastNegative: {tenses: { verb: "死ななかった", verbHiragana: "しななかった", verbRomaji: "shinanakatta" }, error: null},
        te: {tenses: { verb: "死んで", verbHiragana: "しんで", verbRomaji: "shinde" }, error: null},
        negativeTe: {tenses: { verb: "死ななくて", verbHiragana: "しななくて", verbRomaji: "shinanakute" }, error: null},
        volitional: {tenses: { verb: "死のう", verbHiragana: "しのう", verbRomaji: "shinou" }, error: null},
        politePresent: {tenses: { verb: "死にます", verbHiragana: "しにます", verbRomaji: "shinimasu" }, error: null},
        politePast: {tenses: { verb: "死にました", verbHiragana: "しにました", verbRomaji: "shinimashita" }, error: null},
        politeNegative: {tenses: { verb: "死にません", verbHiragana: "しにません", verbRomaji: "shinimasen" }, error: null},
        politePastNegative: {tenses: { verb: "死にませんでした", verbHiragana: "しにませんでした", verbRomaji: "shinimasendeshita" }, error: null},
        politeVolitional: {tenses: { verb: "死にましょう", verbHiragana: "しにましょう", verbRomaji: "shinimashou" }, error: null},
        tai: {tenses: { verb: "死にたい", verbHiragana: "しにたい", verbRomaji: "shinitai" }, error: null},
        causative: {tenses: { verb: "死なせる", verbHiragana: "しなせる", verbRomaji: "shinaseru" }, error: null},
        passive: {tenses: { verb: "死なれる", verbHiragana: "しなれる", verbRomaji: "shinareru" }, error: null},
        command: {tenses: { verb: "死ね", verbHiragana: "しね", verbRomaji: "shine" }, error: null},
        potential: {tenses: { verb: "死ねる", verbHiragana: "しねる", verbRomaji: "shineru" }, error: null},
        conditional: {tenses: { verb: "死ねば", verbHiragana: "しねば", verbRomaji: "shineba" }, error: null},
    }
};

// ichidan verbs
const eruVerb: TestVerb = {
    verb: "食べる",
    verbHiragana: "たべる",
    verbRomaji: "taberu",
    tenses: {
        past: {tenses: { verb: "食べた", verbHiragana: "たべた", verbRomaji: "tabeta" }, error: null},
        negative: {tenses: { verb: "食べない", verbHiragana: "たべない", verbRomaji: "tabenai" }, error: null},
        pastNegative: {tenses: { verb: "食べなかった", verbHiragana: "たべなかった", verbRomaji: "tabenakatta" }, error: null},
        te: {tenses: { verb: "食べて", verbHiragana: "たべて", verbRomaji: "tabete" }, error: null},
        negativeTe: {tenses: { verb: "食べなくて", verbHiragana: "たべなくて", verbRomaji: "tabenakute" }, error: null},
        volitional: {tenses: { verb: "食べよう", verbHiragana: "たべよう", verbRomaji: "tabeyou" }, error: null},
        politePresent: {tenses: { verb: "食べます", verbHiragana: "たべます", verbRomaji: "tabemasu" }, error: null},
        politePast: {tenses: { verb: "食べました", verbHiragana: "たべました", verbRomaji: "tabemashita" }, error: null},
        politeNegative: {tenses: { verb: "食べません", verbHiragana: "たべません", verbRomaji: "tabemasen" }, error: null},
        politePastNegative: {tenses: { verb: "食べませんでした", verbHiragana: "たべませんでした", verbRomaji: "tabemasendeshita" }, error: null},
        politeVolitional: {tenses: { verb: "食べましょう", verbHiragana: "たべましょう", verbRomaji: "tabemashou" }, error: null},
        tai: {tenses: { verb: "食べたい", verbHiragana: "たべたい", verbRomaji: "tabetai" }, error: null},
        causative: {tenses: { verb: "食べさせる", verbHiragana: "たべさせる", verbRomaji: "tabesaseru" }, error: null},
        passive: {tenses: { verb: "食べられる", verbHiragana: "たべられる", verbRomaji: "taberareru" }, error: null},
        command: {tenses: { verb: "食べろ", verbHiragana: "たべろ", verbRomaji: "tabero" }, error: null},
        potential: {tenses: { verb: "食べられる", verbHiragana: "たべられる", verbRomaji: "taberareru" }, error: null},
        conditional: {tenses: { verb: "食べれば", verbHiragana: "たべれば", verbRomaji: "tabereba" }, error: null},
    }
};
const iruVerb: TestVerb = {
    verb: "見る",
    verbHiragana: "みる",
    verbRomaji: "miru",
    tenses: {
        past: {tenses: { verb: "見た", verbHiragana: "みた", verbRomaji: "mita" }, error: null},
        negative: {tenses: { verb: "見ない", verbHiragana: "みない", verbRomaji: "minai" }, error: null},
        pastNegative: {tenses: { verb: "見なかった", verbHiragana: "みなかった", verbRomaji: "minakatta" }, error: null},
        te: {tenses: { verb: "見て", verbHiragana: "みて", verbRomaji: "mite" }, error: null},
        negativeTe: {tenses: { verb: "見なくて", verbHiragana: "みなくて", verbRomaji: "minakute" }, error: null},
        volitional: {tenses: { verb: "見よう", verbHiragana: "みよう", verbRomaji: "miyou" }, error: null},
        politePresent: {tenses: { verb: "見ます", verbHiragana: "みます", verbRomaji: "mimasu" }, error: null},
        politePast: {tenses: { verb: "見ました", verbHiragana: "みました", verbRomaji: "mimashita" }, error: null},
        politeNegative: {tenses: { verb: "見ません", verbHiragana: "みません", verbRomaji: "mimasen" }, error: null},
        politePastNegative: {tenses: { verb: "見ませんでした", verbHiragana: "みませんでした", verbRomaji: "mimasendeshita" }, error: null},
        politeVolitional: {tenses: { verb: "見ましょう", verbHiragana: "みましょう", verbRomaji: "mimashou" }, error: null},
        tai: {tenses: { verb: "見たい", verbHiragana: "みたい", verbRomaji: "mitai" }, error: null},
        causative: {tenses: { verb: "見させる", verbHiragana: "みさせる", verbRomaji: "misaseru" }, error: null},
        passive: {tenses: { verb: "見られる", verbHiragana: "みられる", verbRomaji: "mirareru" }, error: null},
        command: {tenses: { verb: "見ろ", verbHiragana: "みろ", verbRomaji: "miro" }, error: null},
        potential: {tenses: { verb: "見られる", verbHiragana: "みられる", verbRomaji: "mirareru" }, error: null},
        conditional: {tenses: { verb: "見れば", verbHiragana: "みれば", verbRomaji: "mireba" }, error: null},
    }
};

// irregular
const suru: TestVerb = {
    verb: "する",
    verbHiragana: "する",
    verbRomaji: "suru",
    tenses: {
        past: {tenses: { verb: "した", verbHiragana: "した", verbRomaji: "shita" }, error: null},
        negative: {tenses: { verb: "しない", verbHiragana: "しない", verbRomaji: "shinai" }, error: null},
        pastNegative: {tenses: { verb: "しなかった", verbHiragana: "しなかった", verbRomaji: "shinakatta" }, error: null},
        te: {tenses: { verb: "して", verbHiragana: "して", verbRomaji: "shite" }, error: null},
        negativeTe: {tenses: { verb: "しなくて", verbHiragana: "しなくて", verbRomaji: "shinakute" }, error: null},
        volitional: {tenses: { verb: "しよう", verbHiragana: "しよう", verbRomaji: "shiyou" }, error: null},
        politePresent: {tenses: { verb: "します", verbHiragana: "します", verbRomaji: "shimasu" }, error: null},
        politePast: {tenses: { verb: "しました", verbHiragana: "しました", verbRomaji: "shimashita" }, error: null},
        politeNegative: {tenses: { verb: "しません", verbHiragana: "しません", verbRomaji: "shimasen" }, error: null},
        politePastNegative: {tenses: { verb: "しませんでした", verbHiragana: "しませんでした", verbRomaji: "shimasendeshita" }, error: null},
        politeVolitional: {tenses: { verb: "しましょう", verbHiragana: "しましょう", verbRomaji: "shimashou" }, error: null},
        tai: {tenses: { verb: "したい", verbHiragana: "したい", verbRomaji: "shitai" }, error: null},
        causative: {tenses: { verb: "させる", verbHiragana: "させる", verbRomaji: "saseru" }, error: null},
        passive: {tenses: { verb: "される", verbHiragana: "される", verbRomaji: "sareru" }, error: null},
        command: {tenses: { verb: "しろ", verbHiragana: "しろ", verbRomaji: "shiro" }, error: null},
        potential: {tenses: { verb: "出来る", verbHiragana: "できる", verbRomaji: "dekiru" }, error: null},
        conditional: {tenses: { verb: "すれば", verbHiragana: "すれば", verbRomaji: "sureba" }, error: null},
    }
}

const kuru: TestVerb = {
    verb: "来る",
    verbHiragana: "くる",
    verbRomaji: "kuru",
    tenses: {
        past: {tenses: { verb: "来た", verbHiragana: "きた", verbRomaji: "kita" }, error: null},
        negative: {tenses: { verb: "来ない", verbHiragana: "こない", verbRomaji: "konai" }, error: null},
        pastNegative: {tenses: { verb: "来なかった", verbHiragana: "こなかった", verbRomaji: "konakatta" }, error: null},
        te: {tenses: { verb: "来て", verbHiragana: "きて", verbRomaji: "kite" }, error: null},
        negativeTe: {tenses: { verb: "来なくて", verbHiragana: "こなくて", verbRomaji: "konakute" }, error: null},
        volitional: {tenses: { verb: "来よう", verbHiragana: "こよう", verbRomaji: "koyou" }, error: null},
        politePresent: {tenses: { verb: "来ます", verbHiragana: "きます", verbRomaji: "kimasu" }, error: null},
        politePast: {tenses: { verb: "来ました", verbHiragana: "きました", verbRomaji: "kimashita" }, error: null},
        politeNegative: {tenses: { verb: "来ません", verbHiragana: "きません", verbRomaji: "kimasen" }, error: null},
        politePastNegative: {tenses: { verb: "来ませんでした", verbHiragana: "きませんでした", verbRomaji: "kimasendeshita" }, error: null},
        politeVolitional: {tenses: { verb: "来ましょう", verbHiragana: "きましょう", verbRomaji: "kimashou" }, error: null},
        tai: {tenses: { verb: "来たい", verbHiragana: "きたい", verbRomaji: "kitai" }, error: null},
        causative: {tenses: { verb: "来させる", verbHiragana: "こさせる", verbRomaji: "kosaseru" }, error: null},
        passive: {tenses: { verb: "来られる", verbHiragana: "こられる", verbRomaji: "korareru" }, error: null},
        command: {tenses: { verb: "来い", verbHiragana: "こい", verbRomaji: "koi" }, error: null},
        potential: {tenses: { verb: "来られる", verbHiragana: "こられる", verbRomaji: "korareru" }, error: null},
        conditional: {tenses: { verb: "来れば", verbHiragana: "くれば", verbRomaji: "kureba" }, error: null},
    }
}

const verbTestChunk = async (verbToTest: TestVerb, tense: tenseNames) => {
    test(`Verb ${verbToTest.verb} returns ${verbToTest.tenses[tense].tenses!.verb} in ${tense} tense`, async () => {
        const testVerb = verbToTest.verbRomaji;
        const expected = verbToTest.tenses[tense].tenses!.verb;
        const res = await request(app).get(`/verbs/${testVerb}`);
        assert.isNotEmpty(res.body); // Result body should not be empty

        const body = res.body as VerbResult[];
        assert.isDefined(body[0]); // First result of body should not be empty

        const tenseResult = body[0].tenses[tense];
        assert.isNull(tenseResult.error);
        assert.isNotNull(tenseResult.tenses); // Tenses body should have tenses and NO error

        const actual = tenseResult.tenses.verb;
        assert.equal(actual, expected, `Actual should be ${expected}`); // Actual should match the expected
    })
}

const verbTestSuite = async (tense: tenseNames) => {
    // godan
    verbTestChunk(ruVerb, tense);
    verbTestChunk(uVerb, tense);
    verbTestChunk(tsuVerb, tense);
    verbTestChunk(suVerb, tense);
    verbTestChunk(kuVerb, tense);
    verbTestChunk(guVerb, tense);
    verbTestChunk(buVerb, tense);
    verbTestChunk(muVerb, tense);
    verbTestChunk(nuVerb, tense);

    // ichidan
    verbTestChunk(eruVerb, tense);
    verbTestChunk(iruVerb, tense);

    // irregular
    verbTestChunk(suru, tense);
    verbTestChunk(kuru, tense);

}

const simpleTestSuite = async (verbRomaji: string, expected: string, tense: tenseNames) => {
    test(`${verbRomaji} in ${tense} tense`, async () => {
        const testVerb = verbRomaji;
        const res = await request(app).get(`/verbs/${testVerb}`);
        assert.isNotEmpty(res.body); // Result body should not be empty

        const body = res.body as VerbResult[];
        assert.isDefined(body[0]); // First result of body should not be empty

        const tenseResult = body[0].tenses[tense];
        assert.isNull(tenseResult.error);
        assert.isNotNull(tenseResult.tenses); // Tenses body should have tenses and NO error

        const actual = tenseResult.tenses.verb;
        assert.equal(actual, expected, `Actual should be ${expected}`); // Actual should match the expected
    })
}

afterAll(async () => {
    await pool.end();
})


describe("Basic test suite", () => 
{
    test("App loads 200", async () => {
        const res = await request(app).get("/verbs/");

        expect(res.status).toBe(200);
    });

    test("Querying verb database returns a non-empty array", async () => {
        const res = await request(app).get("/verbs/");

        assert.isNotEmpty(res.body);
        assert.isArray(res.body);
        expect(res.body.length).toBeGreaterThan(0);
    });

    test("Verb miru is found", async () => {
        const res = await request(app).get("/verbs/miru");

        expect(res.status).toBe(200);
    })

    test("Searching by verb returns a JSON object of type VerbResult[]", async () => {
        const res = await request(app).get("/verbs/miru");

        assert.isNotEmpty(res.body);
        assertType<VerbResult[]>(res.body);
    })

    test("Verb miru is found when searching by hiragana", async () => {
        const res = await request(app).get("/verbs/みる?searchMode=verbHiragana");

        expect(res.status).toBe(200);
    })

    test("Nonsense query is not found", async () => {
        const res = await request(app).get("/verbs/asdf");

        expect(res.status).toBe(404);
    })

    test("Quiz/verbs route returns all verbs with tenses", async () => {
        const res = await request(app).get("/quiz/verbs");

        expect(res.status).toBe(200);
        assert.isNotEmpty(res.body);
        assertType<VerbResult[]>(res.body);
    })
})


describe("Past tense", () => {
    verbTestSuite("past");
    // todo - add test suites for exception verbs
    
    // test iku
    /*
    simpleTestSuite("iku", "行った", "past");
    */
})

describe("Negative tense", () => {
    verbTestSuite("negative");
})

describe("Past-negative tense", () => {
    verbTestSuite("pastNegative");
})

describe("Te-form", () => {
    verbTestSuite("te");

    // todo: put iku
})

describe("Negative te-form", () => {
    verbTestSuite("negativeTe");
})

describe("Volitional form", () => {
    verbTestSuite("volitional");
})

describe("Polite present", () => {
    verbTestSuite("politePresent");
})

describe("Polite past", () => {
    verbTestSuite("politePast");
})

describe("Polite negative", () => {
    verbTestSuite("politeNegative");
})

describe("Polite past-negative", () => {
    verbTestSuite("politePastNegative");
})

describe("Polite volitional", () => {
    verbTestSuite("politeVolitional");
})

describe("Desiderative (tai) form", () => {
    verbTestSuite("tai");
})

describe("Causative tense", () => {
    verbTestSuite("causative");
})

describe("Passive tense", () => {
    verbTestSuite("passive");
})

describe("Command form", () => {
    verbTestSuite("command");
})

describe("Potential form", () => {
    verbTestSuite("potential");
})

describe("Conditional (ba) form", () => {
    verbTestSuite("conditional");
})