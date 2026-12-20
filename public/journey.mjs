export const JOURNEY=[
 {title:'첫 만남',hint:'금빛 느낌표가 있는 안내원 리아에게 이야기를 걸어 보세요.',target:'guide'},
 {title:'모험가의 길',hint:'모험가 길드로 가서 길드장에게 모험의 시작을 물어보세요.',target:'quests'},
 {title:'나의 작은 친구',hint:'나의 집에 들어가 드래곤 돌보는 법을 배워 보세요.',target:'homebase'},
 {title:'드래곤의 첫 식사',hint:'집에서 드래곤에게 달빛 열매를 먹여 보세요.',target:'homebase'},
 {title:'정령의 숲으로',hint:'숲 입구를 지나 열매나 목재를 하나 채집해 보세요.',target:'forest'},
 {title:'나만의 상점',hint:'시장에 있는 상인에게 상품을 파는 방법을 배워 보세요.',target:'market'},
 {title:'첫 상품 등록',hint:'시장 상인에게 채집한 물건을 팔아 보세요. 가격은 네가 정해요!',target:'market'},
 {title:'현실과 왕국을 잇는 상단',hint:'왕립 상단에 가서 실제 교실 보상 이용권을 살펴보세요.',target:'shop'},
 {title:'골드의 보금자리',hint:'은행의 금고지기에게 저축과 실수령액을 물어보세요.',target:'bank'},
 {title:'함께 만드는 왕국',hint:'왕궁에서 감사관과 대화하고 왕국의 세금과 공동 사업을 알아보세요.',target:'treasury'},
 {title:'하루의 의뢰',hint:'길드의 의뢰 담당자에게 일일 퀘스트를 받는 방법을 배워요.',target:'quests',npc:'questkeeper',phase:'일일 퀘스트'},
 {title:'함께 세우는 왕국',hint:'왕궁의 재무관에게 공동 퀘스트와 예산 투표 방법을 배워요.',target:'treasury',npc:'minister',phase:'공동 퀘스트'},
 {title:'왕국의 모험가',hint:'이제 매일 의뢰에 참여하고 친구들과 왕국을 발전시켜요!',target:null,phase:'자유 모험'}
];
const unlock={quests:1,homebase:2,forest:4,market:5,shop:7,bank:8,treasury:9,trade:10,fund:10,mint:10,raid:10,mine:10,lake:10,valley:10};
export const isUnlocked=(id,step,teacher=false)=>teacher||step>=(unlock[id]??0);
export const journeyStep=p=>Math.max(0,Math.min(12,Number(p?.adventure?.journey)||0));
export const TALK_STEP={guide:0,quests:1,homebase:2,market:5,shop:7,bank:8,treasury:9,daily:10,cooperative:11};

export const phaseName=step=>step<10?'메인 퀘스트':step===10?'일일 퀘스트':step===11?'공동 퀘스트':'모험가 생활';
export const dailyUnlocked=step=>step>=11;
export const cooperativeUnlocked=step=>step>=12;
