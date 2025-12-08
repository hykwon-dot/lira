const { getPrismaClient } = require('./src/lib/prisma.ts');
const { hashPassword, verifyPassword } = require('./src/lib/hash.ts');
const { signToken, verifyToken } = require('./src/lib/jwt.ts');

class SystemTester {
  constructor() {
    this.testResults = [];
    this.testUsers = {};
    this.testData = {};
  }

  log(category, test, status, message, details = null) {
    const result = { category, test, status, message, details, timestamp: new Date().toISOString() };
    this.testResults.push(result);
    const icon = status === 'PASS' ? '?? : status === 'FAIL' ? '?? : '? ï¸';
    console.log(`${icon} [${category}] ${test}: ${message}`);
    if (details) console.log(`   Details: ${JSON.stringify(details, null, 2)}`);
  }

  async setupTestData() {
    console.log('?”§ ?ŒìŠ¤???°ì´???¤ì • ì¤?..\n');
    
    try {
      const prisma = await getPrismaClient();
      
      // ?ŒìŠ¤???¬ìš©?ë“¤ ?ì„±
      const users = [
        { role: 'USER', email: `test-user-${Date.now()}@example.com`, name: '?ŒìŠ¤??ê³ ê°' },
        { role: 'INVESTIGATOR', email: `test-investigator-${Date.now()}@example.com`, name: '?ŒìŠ¤???ì •' },
        { role: 'ENTERPRISE', email: `test-enterprise-${Date.now()}@example.com`, name: '?ŒìŠ¤??ê¸°ì—…' },
        { role: 'ADMIN', email: `test-admin-${Date.now()}@example.com`, name: '?ŒìŠ¤??ê´€ë¦¬ìž' }
      ];

      for (const userData of users) {
        const hashedPwd = await hashPassword('TestPassword123!');
        const user = await prisma.user.create({
          data: {
            ...userData,
            password: hashedPwd
          }
        });
        this.testUsers[userData.role] = user;

        // ?ì • ?„ë¡œ???ì„±
        if (userData.role === 'INVESTIGATOR') {
          const investigatorProfile = await prisma.investigatorProfile.create({
            data: {
              userId: user.id,
              specialties: ['FIELD_TAIL', 'UNDERCOVER'],
              experienceYears: 5,
              contactPhone: '01012345678',
              status: 'APPROVED'
            }
          });
          this.testData.investigatorProfile = investigatorProfile;
        }

        // ê³ ê° ?„ë¡œ???ì„±
        if (userData.role === 'USER') {
          const customerProfile = await prisma.customerProfile.create({
            data: {
              userId: user.id,
              phone: '01087654321',
              preferredCaseTypes: ['INFIDELITY'],
              budgetMin: 1000000,
              budgetMax: 5000000,
              termsAcceptedAt: new Date(),
              privacyAcceptedAt: new Date()
            }
          });
          this.testData.customerProfile = customerProfile;
        }
      }

      console.log('???ŒìŠ¤???°ì´???¤ì • ?„ë£Œ\n');
      return true;
    } catch (error) {
      console.error('???ŒìŠ¤???°ì´???¤ì • ?¤íŒ¨:', error);
      return false;
    }
  }

  async testAuthentication() {
    console.log('?” ?¸ì¦ ?œìŠ¤???ŒìŠ¤??..\n');

    try {
      // 1. ?Œì›ê°€???ŒìŠ¤??      const registerData = {
        role: 'USER',
        email: `register-test-${Date.now()}@example.com`,
        password: 'TestPassword123!',
        name: '?Œì›ê°€???ŒìŠ¤??,
        acceptsTerms: true,
        acceptsPrivacy: true
      };

      // ?¤ì œ API ?¸ì¶œ ?œë??ˆì´??      const prisma = await getPrismaClient();
      const hashedPwd = await hashPassword(registerData.password);
      const newUser = await prisma.user.create({
        data: {
          email: registerData.email,
          name: registerData.name,
          password: hashedPwd,
          role: registerData.role
        }
      });

      this.log('AUTH', '?Œì›ê°€??, 'PASS', '???¬ìš©???ì„± ?±ê³µ', { id: newUser.id });

      // 2. ë¡œê·¸???ŒìŠ¤??      const loginUser = await prisma.user.findUnique({
        where: { email: registerData.email }
      });

      const passwordValid = await verifyPassword(registerData.password, loginUser.password);
      if (passwordValid) {
        const token = signToken({ userId: loginUser.id, role: loginUser.role });
        const decoded = verifyToken(token);
        
        if (decoded && decoded.userId === loginUser.id) {
          this.log('AUTH', 'ë¡œê·¸??, 'PASS', 'JWT ? í° ?ì„±/ê²€ì¦??±ê³µ');
        } else {
          this.log('AUTH', 'ë¡œê·¸??, 'FAIL', 'JWT ? í° ê²€ì¦??¤íŒ¨');
        }
      } else {
        this.log('AUTH', 'ë¡œê·¸??, 'FAIL', 'ë¹„ë?ë²ˆí˜¸ ê²€ì¦??¤íŒ¨');
      }

      // 3. ê¶Œí•œ ?ŒìŠ¤??      for (const [role, user] of Object.entries(this.testUsers)) {
        const token = signToken({ userId: user.id, role: user.role });
        const decoded = verifyToken(token);
        
        if (decoded && decoded.role === role) {
          this.log('AUTH', `${role} ê¶Œí•œ`, 'PASS', '??•  ê¸°ë°˜ ? í° ê²€ì¦??±ê³µ');
        } else {
          this.log('AUTH', `${role} ê¶Œí•œ`, 'FAIL', '??•  ê¸°ë°˜ ? í° ê²€ì¦??¤íŒ¨');
        }
      }

    } catch (error) {
      this.log('AUTH', '?¸ì¦ ?œìŠ¤??, 'FAIL', '?¸ì¦ ?ŒìŠ¤???¤íŒ¨', error.message);
    }
  }

  async testInvestigatorManagement() {
    console.log('?‘® ?ì • ê´€ë¦??œìŠ¤???ŒìŠ¤??..\n');

    try {
      const prisma = await getPrismaClient();

      // 1. ?ì • ?Œì›ê°€??      const investigatorData = {
        role: 'INVESTIGATOR',
        email: `investigator-test-${Date.now()}@example.com`,
        password: 'TestPassword123!',
        name: '? ê·œ ?ì •',
        specialties: ['FIELD_TAIL', 'DIGITAL_FORENSICS'],
        experienceYears: 3,
        contactPhone: '01011112222'
      };

      const hashedPwd = await hashPassword(investigatorData.password);
      const newInvestigator = await prisma.user.create({
        data: {
          email: investigatorData.email,
          name: investigatorData.name,
          password: hashedPwd,
          role: investigatorData.role
        }
      });

      const investigatorProfile = await prisma.investigatorProfile.create({
        data: {
          userId: newInvestigator.id,
          specialties: investigatorData.specialties,
          experienceYears: investigatorData.experienceYears,
          contactPhone: investigatorData.contactPhone,
          status: 'PENDING'
        }
      });

      this.log('INVESTIGATOR', '?ì • ?Œì›ê°€??, 'PASS', 'PENDING ?íƒœë¡??ì • ?ì„± ?±ê³µ');

      // 2. ê´€ë¦¬ìž ?¹ì¸
      const approved = await prisma.investigatorProfile.update({
        where: { id: investigatorProfile.id },
        data: {
          status: 'APPROVED',
          reviewedAt: new Date(),
          reviewedById: this.testUsers.ADMIN.id,
          reviewNote: '?ŒìŠ¤???¹ì¸'
        }
      });

      this.log('INVESTIGATOR', 'ê´€ë¦¬ìž ?¹ì¸', 'PASS', '?ì • ?¹ì¸ ì²˜ë¦¬ ?±ê³µ');

      // 3. ?ì • ëª©ë¡ ì¡°íšŒ
      const approvedInvestigators = await prisma.investigatorProfile.findMany({
        where: { status: 'APPROVED' },
        include: { user: true }
      });

      const isInList = approvedInvestigators.some(inv => inv.id === investigatorProfile.id);
      if (isInList) {
        this.log('INVESTIGATOR', '?ì • ëª©ë¡', 'PASS', '?¹ì¸???ì •??ëª©ë¡???œì‹œ??);
      } else {
        this.log('INVESTIGATOR', '?ì • ëª©ë¡', 'FAIL', '?¹ì¸???ì •??ëª©ë¡???†ìŒ');
      }

      // 4. ?ì • ?„ë¡œ???˜ì •
      const updatedProfile = await prisma.investigatorProfile.update({
        where: { id: investigatorProfile.id },
        data: {
          experienceYears: 5,
          contactPhone: '01033334444'
        }
      });

      this.log('INVESTIGATOR', '?„ë¡œ???˜ì •', 'PASS', '?ì • ?„ë¡œ???˜ì • ?±ê³µ');

    } catch (error) {
      this.log('INVESTIGATOR', '?ì • ê´€ë¦?, 'FAIL', '?ì • ê´€ë¦??ŒìŠ¤???¤íŒ¨', error.message);
    }
  }

  async testInvestigationRequests() {
    console.log('?“‹ ì¡°ì‚¬ ?˜ë¢° ?œìŠ¤???ŒìŠ¤??..\n');

    try {
      const prisma = await getPrismaClient();

      // 1. ì¡°ì‚¬ ?˜ë¢° ?ì„±
      const scenario = await prisma.scenario.findFirst();
      if (!scenario) {
        this.log('INVESTIGATION', '?˜ë¢° ?ì„±', 'FAIL', '?ŒìŠ¤?¸ìš© ?œë‚˜ë¦¬ì˜¤ê°€ ?†ìŒ');
        return;
      }

      const investigationRequest = await prisma.investigationRequest.create({
        data: {
          userId: this.testUsers.USER.id,
          scenarioId: scenario.id,
          title: '?ŒìŠ¤??ì¡°ì‚¬ ?˜ë¢°',
          details: '?ŒìŠ¤?¸ìš© ì¡°ì‚¬ ?˜ë¢°?…ë‹ˆ??',
          desiredOutcome: 'ì§„ì‹¤ ê·œëª…',
          budgetMin: 1000000,
          budgetMax: 3000000,
          status: 'MATCHING'
        }
      });

      this.log('INVESTIGATION', '?˜ë¢° ?ì„±', 'PASS', 'ì¡°ì‚¬ ?˜ë¢° ?ì„± ?±ê³µ', { id: investigationRequest.id });

      // 2. ?ì • ë°°ì •
      const assignedRequest = await prisma.investigationRequest.update({
        where: { id: investigationRequest.id },
        data: { 
          investigatorId: this.testData.investigatorProfile.id,
          acceptedAt: new Date()
        }
      });

      this.log('INVESTIGATION', '?ì • ë°°ì •', 'PASS', '?ì • ë°°ì • ?±ê³µ');

      // 3. ?„ë£Œ ì²˜ë¦¬
      await prisma.investigationRequest.update({
        where: { id: investigationRequest.id },
        data: { 
          completedAt: new Date()
        }
      });

      this.log('INVESTIGATION', '?„ë£Œ ì²˜ë¦¬', 'PASS', 'ì¡°ì‚¬ ?„ë£Œ ì²˜ë¦¬ ?±ê³µ');

      this.testData.investigationRequest = investigationRequest;

    } catch (error) {
      this.log('INVESTIGATION', 'ì¡°ì‚¬ ?˜ë¢°', 'FAIL', 'ì¡°ì‚¬ ?˜ë¢° ?ŒìŠ¤???¤íŒ¨', error.message);
    }
  }

  async testCommunication() {
    console.log('?’¬ ?˜ì‚¬?Œí†µ ?œìŠ¤???ŒìŠ¤??..\n');

    try {
      const prisma = await getPrismaClient();

      if (!this.testData.investigationRequest) {
        this.log('COMMUNICATION', '?€???œìŠ¤??, 'FAIL', '?ŒìŠ¤?¸ìš© ì¡°ì‚¬ ?˜ë¢°ê°€ ?†ìŒ');
        return;
      }

      // 1. ?€?”ë°© ?ì„±
      const conversation = await prisma.conversation.create({
        data: {
          userId: this.testUsers.USER.id,
          title: 'ì¡°ì‚¬ ê´€???ë‹´'
        }
      });

      this.log('COMMUNICATION', '?€?”ë°© ?ì„±', 'PASS', '?€?”ë°© ?ì„± ?±ê³µ');

      // 2. ë©”ì‹œì§€ ?„ì†¡ (ê³ ê°)
      const customerMessage = await prisma.message.create({
        data: {
          conversationId: conversation.id,
          role: 'USER',
          content: '?ˆë…•?˜ì„¸?? ì¡°ì‚¬ ì§„í–‰ ?í™©??ê¶ê¸ˆ?©ë‹ˆ??'
        }
      });

      this.log('COMMUNICATION', 'ê³ ê° ë©”ì‹œì§€', 'PASS', 'ê³ ê° ë©”ì‹œì§€ ?„ì†¡ ?±ê³µ');

      // 3. AI ?‘ë‹µ ë©”ì‹œì§€
      const aiMessage = await prisma.message.create({
        data: {
          conversationId: conversation.id,
          role: 'AI',
          content: '?ˆë…•?˜ì„¸?? ì¡°ì‚¬ ì§„í–‰ ?í™©???€???„ì??œë¦¬ê² ìŠµ?ˆë‹¤.'
        }
      });

      this.log('COMMUNICATION', 'AI ë©”ì‹œì§€', 'PASS', 'AI ë©”ì‹œì§€ ?„ì†¡ ?±ê³µ');

      // 4. ë©”ì‹œì§€ ì¡°íšŒ
      const messages = await prisma.message.findMany({
        where: { conversationId: conversation.id },
        orderBy: { createdAt: 'asc' }
      });

      if (messages.length === 2) {
        this.log('COMMUNICATION', 'ë©”ì‹œì§€ ì¡°íšŒ', 'PASS', '?€???´ì—­ ì¡°íšŒ ?±ê³µ');
      } else {
        this.log('COMMUNICATION', 'ë©”ì‹œì§€ ì¡°íšŒ', 'FAIL', 'ë©”ì‹œì§€ ?˜ê? ?¼ì¹˜?˜ì? ?ŠìŒ');
      }

    } catch (error) {
      this.log('COMMUNICATION', '?˜ì‚¬?Œí†µ', 'FAIL', '?˜ì‚¬?Œí†µ ?ŒìŠ¤???¤íŒ¨', error.message);
    }
  }

  async testAISimulation() {
    console.log('?¤– AI ?œë??ˆì´???ŒìŠ¤??..\n');

    try {
      // ChatGPT API ???•ì¸
      const OPENAI_API_KEY = process.env.OPENAI_API_KEY || 'REDACTED_OPENAI_KEY';
      
      if (OPENAI_API_KEY && OPENAI_API_KEY.startsWith('sk-')) {
        this.log('AI', 'API ???•ì¸', 'PASS', 'OpenAI API ???¤ì •??);
      } else {
        this.log('AI', 'API ???•ì¸', 'FAIL', 'OpenAI API ???„ë½');
      }

      // ?œë‚˜ë¦¬ì˜¤ ì¡°íšŒ
      const prisma = await getPrismaClient();
      const scenarios = await prisma.scenario.findMany({
        where: { isActive: true }
      });

      if (scenarios.length > 0) {
        this.log('AI', '?œë‚˜ë¦¬ì˜¤ ì¡°íšŒ', 'PASS', `${scenarios.length}ê°??œë‚˜ë¦¬ì˜¤ ì¡°íšŒ ?±ê³µ`);
      } else {
        this.log('AI', '?œë‚˜ë¦¬ì˜¤ ì¡°íšŒ', 'FAIL', '?œì„± ?œë‚˜ë¦¬ì˜¤ê°€ ?†ìŒ');
      }

    } catch (error) {
      this.log('AI', 'AI ?œë??ˆì´??, 'FAIL', 'AI ?œë??ˆì´???ŒìŠ¤???¤íŒ¨', error.message);
    }
  }

  async testAdminFunctions() {
    console.log('?™ï¸ ê´€ë¦¬ìž ê¸°ëŠ¥ ?ŒìŠ¤??..\n');

    try {
      const prisma = await getPrismaClient();

      // 1. ?€?œë³´???°ì´??ì¡°íšŒ
      const [totalUsers, investigatorCounts, requestCounts] = await Promise.all([
        prisma.user.count(),
        prisma.investigatorProfile.groupBy({
          by: ['status'],
          _count: true
        }),
        prisma.investigationRequest.groupBy({
          by: ['status'],
          _count: true
        })
      ]);

      this.log('ADMIN', '?€?œë³´??ì¡°íšŒ', 'PASS', 'ê´€ë¦¬ìž ?€?œë³´???°ì´??ì¡°íšŒ ?±ê³µ', {
        totalUsers,
        investigatorCounts: investigatorCounts.length,
        requestCounts: requestCounts.length
      });

      // 2. ?¬ìš©??ê´€ë¦?      const users = await prisma.user.findMany({
        take: 5,
        include: {
          investigator: true,
          customerProfile: true
        }
      });

      this.log('ADMIN', '?¬ìš©??ê´€ë¦?, 'PASS', '?¬ìš©??ëª©ë¡ ì¡°íšŒ ?±ê³µ');

      // 3. ?œë‚˜ë¦¬ì˜¤ ê´€ë¦?      const activeScenarios = await prisma.scenario.count({
        where: { isActive: true }
      });

      this.log('ADMIN', '?œë‚˜ë¦¬ì˜¤ ê´€ë¦?, 'PASS', `?œì„± ?œë‚˜ë¦¬ì˜¤ ${activeScenarios}ê°??•ì¸`);

    } catch (error) {
      this.log('ADMIN', 'ê´€ë¦¬ìž ê¸°ëŠ¥', 'FAIL', 'ê´€ë¦¬ìž ê¸°ëŠ¥ ?ŒìŠ¤???¤íŒ¨', error.message);
    }
  }

  async cleanupTestData() {
    console.log('\n?§¹ ?ŒìŠ¤???°ì´???•ë¦¬ ì¤?..');

    try {
      const prisma = await getPrismaClient();

      // ?ì„±???ŒìŠ¤???°ì´???? œ
      for (const user of Object.values(this.testUsers)) {
        // ê´€???°ì´??ë¨¼ì? ?? œ
        await prisma.investigatorProfile.deleteMany({ where: { userId: user.id } });
        await prisma.customerProfile.deleteMany({ where: { userId: user.id } });
        await prisma.message.deleteMany({ where: { conversationId: { in: (await prisma.conversation.findMany({ where: { userId: user.id }, select: { id: true } })).map(c => c.id) } } });
        await prisma.conversation.deleteMany({ where: { userId: user.id } });
        await prisma.investigationRequest.deleteMany({ where: { userId: user.id } });
        
        // ?¬ìš©???? œ
        await prisma.user.delete({ where: { id: user.id } });
      }

      console.log('???ŒìŠ¤???°ì´???•ë¦¬ ?„ë£Œ');
    } catch (error) {
      console.error('? ï¸ ?ŒìŠ¤???°ì´???•ë¦¬ ì¤??¤ë¥˜:', error.message);
    }
  }

  async runAllTests() {
    console.log('?? LI-ONE ?„ì²´ ?œìŠ¤???ŒìŠ¤???œìž‘...\n');

    // ?ŒìŠ¤???°ì´???¤ì •
    const setupSuccess = await this.setupTestData();
    if (!setupSuccess) {
      console.log('???ŒìŠ¤???°ì´???¤ì • ?¤íŒ¨ë¡??ŒìŠ¤??ì¤‘ë‹¨');
      return false;
    }

    // ëª¨ë“  ?ŒìŠ¤???¤í–‰
    await this.testAuthentication();
    await this.testInvestigatorManagement();
    await this.testInvestigationRequests();
    await this.testCommunication();
    await this.testAISimulation();
    await this.testAdminFunctions();

    // ?ŒìŠ¤???°ì´???•ë¦¬
    await this.cleanupTestData();

    // ê²°ê³¼ ?”ì•½
    console.log('\n?“Š ?ŒìŠ¤??ê²°ê³¼ ?”ì•½:');
    const categories = [...new Set(this.testResults.map(r => r.category))];
    
    categories.forEach(category => {
      const categoryResults = this.testResults.filter(r => r.category === category);
      const passed = categoryResults.filter(r => r.status === 'PASS').length;
      const failed = categoryResults.filter(r => r.status === 'FAIL').length;
      const warnings = categoryResults.filter(r => r.status === 'WARN').length;
      
      console.log(`\n[${category}]`);
      console.log(`  ???±ê³µ: ${passed}`);
      console.log(`  ???¤íŒ¨: ${failed}`);
      console.log(`  ? ï¸ ê²½ê³ : ${warnings}`);
    });

    const totalPassed = this.testResults.filter(r => r.status === 'PASS').length;
    const totalFailed = this.testResults.filter(r => r.status === 'FAIL').length;
    const totalWarnings = this.testResults.filter(r => r.status === 'WARN').length;
    const successRate = ((totalPassed / this.testResults.length) * 100).toFixed(1);

    console.log(`\n?Ž¯ ?„ì²´ ê²°ê³¼:`);
    console.log(`  ì´??ŒìŠ¤?? ${this.testResults.length}`);
    console.log(`  ???±ê³µ: ${totalPassed}`);
    console.log(`  ???¤íŒ¨: ${totalFailed}`);
    console.log(`  ? ï¸ ê²½ê³ : ${totalWarnings}`);
    console.log(`  ?“ˆ ?±ê³µë¥? ${successRate}%`);

    if (totalFailed === 0) {
      console.log('\n?Ž‰ ëª¨ë“  ?ŒìŠ¤???µê³¼! ?œìŠ¤??ì¤€ë¹??„ë£Œ');
      return true;
    } else {
      console.log('\n?”§ ?¼ë? ?ŒìŠ¤???¤íŒ¨. ?˜ì •???„ìš”?©ë‹ˆ??');
      
      // ?¤íŒ¨???ŒìŠ¤???ì„¸ ì¶œë ¥
      console.log('\n???¤íŒ¨???ŒìŠ¤?¸ë“¤:');
      this.testResults
        .filter(r => r.status === 'FAIL')
        .forEach(r => {
          console.log(`  - [${r.category}] ${r.test}: ${r.message}`);
        });
      
      return false;
    }
  }
}

// ?ŒìŠ¤???¤í–‰
async function main() {
  const tester = new SystemTester();
  const success = await tester.runAllTests();
  process.exit(success ? 0 : 1);
}

main().catch(console.error);
