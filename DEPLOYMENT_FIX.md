# ?°ì´?°ë² ?´ìŠ¤ ?°ê²° ë¬¸ì œ ?´ê²° ë°©ë²•

## ë¬¸ì œ ì§„ë‹¨
- ë¡œì»¬ ?˜ê²½: SSL ?¤ì • ë¬¸ì œë¡??¸í•œ ?°ì´?°ë² ?´ìŠ¤ ?°ê²° ?¤íŒ¨ ??**?´ê²°??*
- ?„ë¡œ?•ì…˜ ?˜ê²½: AWS Amplify ?˜ê²½ ë³€???¤ì • ?„ìš”

## ?´ê²°???¬í•­
1. **SSL ?°ê²° ?¤ì • ?˜ì •**: DATABASE_URL??`?ssl={"rejectUnauthorized":false}` ì¶”ê?
2. **?˜ê²½ ë³€??ë¡œë”© ê°œì„ **: ?˜ë™ .env ?Œì¼ ë¡œë”© ë¡œì§ ì¶”ê?
3. **?ì„¸??ë¡œê¹… ì¶”ê?**: API ?”ë“œ?¬ì¸?¸ì— ?”ë²„ê¹?ë¡œê·¸ ì¶”ê?

## AWS Amplify ?˜ê²½ ë³€???¤ì • ë°©ë²•

### 1. Amplify ì½˜ì†” ?‘ì†
1. AWS Amplify ì½˜ì†”??ë¡œê·¸??2. LIRA ??? íƒ
3. ì¢Œì¸¡ ë©”ë‰´?ì„œ "Environment variables" ?´ë¦­

### 2. ?˜ê²½ ë³€??ì¶”ê?/?˜ì •
?¤ìŒ ?˜ê²½ ë³€?˜ë“¤???¤ì •?˜ì„¸??

```
DATABASE_URL=mysql://lira_user:asdasd11@lira-db.cluster-ctkse40gyfit.ap-northeast-2.rds.amazonaws.com:3306/lira?ssl={"rejectUnauthorized":false}

SHADOW_DATABASE_URL=mysql://lira_user:asdasd11@lira-db.cluster-ctkse40gyfit.ap-northeast-2.rds.amazonaws.com:3306/lira_shadow?ssl={"rejectUnauthorized":false}

JWT_SECRET=lira_production_jwt_secret_2024_secure_key_replace_in_production

OPENAI_API_KEY=REDACTED_OPENAI_KEY

NODE_ENV=production

LOG_LEVEL=info
```

### 3. ?¬ë°°???˜ê²½ ë³€???¤ì • ???±ì„ ?¬ë°°?¬í•˜?¸ìš”:
1. "Hosting" ??œ¼ë¡??´ë™
2. ìµœì‹  ì»¤ë°‹?ì„œ "Redeploy this version" ?´ë¦­

### 4. ë°°í¬ ???•ì¸
ë°°í¬ ?„ë£Œ ???¤ìŒ URLë¡??¬ìŠ¤ì²´í¬:
- `https://lira365.com/api/health/deployment`
- `https://lira365.com/api/test-db`

## ì¶”ê? ê°œì„ ?¬í•­

### 1. RDS ë³´ì•ˆ ê·¸ë£¹ ?•ì¸
RDS ?´ëŸ¬?¤í„°??ë³´ì•ˆ ê·¸ë£¹?ì„œ ?¤ìŒ???•ì¸:
- ?¬íŠ¸ 3306???´ë ¤?ˆëŠ”ì§€
- Amplify??IP ë²”ìœ„?ì„œ ?‘ê·¼ ê°€?¥í•œì§€

### 2. ?°ê²° ?€ë§??¤ì •
ê³ ì„±?¥ì„ ?„í•´ DATABASE_URL???°ê²° ?€ë§??µì…˜ ì¶”ê?:
```
?ssl={"rejectUnauthorized":false}&connection_limit=5&pool_timeout=20
```

### 3. ëª¨ë‹ˆ?°ë§ ?¤ì •
CloudWatch?ì„œ ?¤ìŒ ë©”íŠ¸ë¦?ëª¨ë‹ˆ?°ë§:
- RDS ?°ê²° ??- API ?‘ë‹µ ?œê°„
- ?¤ë¥˜??
## ë¬¸ì œ ?´ê²° ì²´í¬ë¦¬ìŠ¤??
- [x] ë¡œì»¬ ?°ì´?°ë² ?´ìŠ¤ ?°ê²° ?ŒìŠ¤??- [x] SSL ?¤ì • ?˜ì •
- [x] ?˜ê²½ ë³€??ë¡œë”© ë¡œì§ ê°œì„ 
- [x] API ë¡œê¹… ì¶”ê?
- [ ] Amplify ?˜ê²½ ë³€???¤ì •
- [ ] ?„ë¡œ?•ì…˜ ?¬ë°°??- [ ] ?¬ìŠ¤ì²´í¬ API ?ŒìŠ¤??- [ ] ?Œì›ê°€??ì¡°ì‚¬??ëª©ë¡ ê¸°ëŠ¥ ?ŒìŠ¤??
## ?ˆìƒ ê²°ê³¼
???˜ì •?¬í•­?¤ì„ ?ìš©?˜ë©´:
1. ?Œì›ê°€???˜ì´ì§€?ì„œ "?œë²„ ?¤ë¥˜" ?´ê²°
2. `/investigators` ?˜ì´ì§€?ì„œ "?°ì´?°ë? ë¶ˆëŸ¬?????†ìŠµ?ˆë‹¤" ?´ê²°
3. ëª¨ë“  ?°ì´?°ë² ?´ìŠ¤ ê´€??API ?•ìƒ ?‘ë™
