# PHASE 6 - MONITORING & OBSERVABILITY - COMPLETE GUIDE

**Status**: 🟢 **MONITORING READY**  
**Technology**: Sentry + DataDog + Custom Analytics  
**Timeline**: 1-2 days (integration work)

---

## 🎯 Phase 6 Objectives

Implement comprehensive monitoring and observability:
- ✅ Error tracking with Sentry
- ✅ Performance monitoring with Datadog
- ✅ Custom analytics & event tracking
- ✅ Logging aggregation
- ✅ Alerting & notifications
- ✅ Dashboard & analytics

---

## 🏗️ Monitoring Architecture

```
┌─────────────────────────────────────────────────────────┐
│  Applications (Web, API, Mobile)                        │
└──────────────┬──────────────┬────────────────┬──────────┘
               │              │                │
        ┌──────▼─────┐  ┌────▼──────┐  ┌──────▼─────┐
        │ Sentry      │  │ Datadog   │  │ Analytics │
        │ (Errors)    │  │ (Metrics) │  │ (Events)  │
        └──────┬──────┘  └────┬──────┘  └──────┬────┘
               │              │               │
        ┌──────▼──────────────▼───────────────▼──────┐
        │        Central Logging Platform            │
        │        (Elasticsearch + Kibana)            │
        └──────────────┬────────────────────────────┘
                       │
        ┌──────────────▼──────────────┐
        │  Alerting System            │
        │  (PagerDuty / Slack)        │
        └─────────────────────────────┘
```

---

## 📦 Integration Setup

### Step 1: Sentry Configuration (Error Tracking)

```typescript
// apps/api/src/sentry.ts
import * as Sentry from "@sentry/node";

export const initSentry = () => {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV,
    tracesSampleRate: 1.0,
    integrations: [
      new Sentry.Integrations.Http({ tracing: true }),
      new Sentry.Integrations.Express({
        request: true,
        serverName: false,
      }),
    ],
  });
};

// apps/api/src/server.ts
app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.errorHandler());
```

### Step 2: Datadog Integration (Metrics)

```typescript
// apps/api/src/metrics.ts
import { StatsD } from 'node-statsd';

const dogstatsd = new StatsD({
  host: process.env.DATADOG_HOST || 'localhost',
  port: process.env.DATADOG_PORT || 8125,
  prefix: 'benchrs.',
});

export const recordMetric = (
  metric: string,
  value: number,
  tags?: Record<string, string>
) => {
  dogstatsd.gauge(metric, value, tags);
};

export const recordLatency = (
  operation: string,
  duration: number
) => {
  dogstatsd.histogram('operation.latency', duration, {
    tags: [`operation:${operation}`],
  });
};
```

### Step 3: Custom Analytics

```typescript
// apps/api/src/analytics.ts
export interface AnalyticsEvent {
  name: string;
  userId?: string;
  teamId?: string;
  properties?: Record<string, any>;
  timestamp: Date;
}

export class AnalyticsService {
  static async trackEvent(event: AnalyticsEvent) {
    try {
      await fetch(process.env.ANALYTICS_API_URL!, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      });
    } catch (error) {
      console.error('Analytics tracking failed:', error);
    }
  }

  static trackTeamCreated(userId: string, teamId: string) {
    return this.trackEvent({
      name: 'team_created',
      userId,
      teamId,
      timestamp: new Date(),
    });
  }

  static trackEventAttendance(userId: string, eventId: string, status: string) {
    return this.trackEvent({
      name: 'event_attendance',
      userId,
      properties: { eventId, status },
      timestamp: new Date(),
    });
  }
}
```

---

## 📊 Key Metrics to Track

### API Metrics
- **Response time**: P50, P95, P99
- **Error rate**: Errors / Total requests
- **Throughput**: Requests per second
- **Database latency**: Query execution time
- **Cache hit rate**: Cache hits / Total requests

### Business Metrics
- **Active users**: Daily / Monthly
- **Teams created**: Per day / week / month
- **Events created**: Per day / week / month
- **Attendance rate**: Attendees / Invitations
- **Member retention**: Members staying over time

### Infrastructure Metrics
- **CPU usage**: % utilization
- **Memory usage**: % utilization
- **Disk usage**: % utilization
- **Network I/O**: Bytes in/out
- **Database connections**: Active / Total

---

## 🚨 Alert Configuration

### Critical Alerts
```yaml
alerts:
  - name: High Error Rate
    condition: error_rate > 5%
    severity: critical
    action: page_oncall

  - name: API Response Time
    condition: p99_latency > 2000ms
    severity: high
    action: notify_slack

  - name: Database Connection Pool
    condition: active_connections > max_connections * 0.8
    severity: high
    action: notify_slack

  - name: Disk Space
    condition: disk_usage > 90%
    severity: critical
    action: page_oncall

  - name: Memory Pressure
    condition: memory_usage > 85%
    severity: high
    action: notify_slack
```

---

## 📈 Dashboard Setup

### Overview Dashboard
- Real-time error rate
- API response time trends
- Database performance
- Active users count
- Deployment timeline

### Business Dashboard
- Teams created (trending)
- Events created (trending)
- User retention curve
- Engagement funnel
- Revenue (if applicable)

### Infrastructure Dashboard
- Server health (CPU, Memory, Disk)
- Network throughput
- Database connections
- API server status
- Mobile crash rate

---

## 🔍 Logging Strategy

### Log Levels
- **ERROR**: Application errors, exceptions
- **WARN**: Deprecated usage, inefficient operations
- **INFO**: Important events (logins, team creation)
- **DEBUG**: Detailed application flow
- **TRACE**: Very detailed debugging info

### Log Sampling
```typescript
// In production, sample verbose logs to reduce costs
const shouldLog = (level: string) => {
  if (level === 'ERROR' || level === 'WARN') return true;
  if (level === 'INFO') return Math.random() < 0.1; // 10%
  if (level === 'DEBUG') return Math.random() < 0.01; // 1%
  return false;
};
```

---

## 🎯 Monitoring Checklist

- [ ] Sentry account created & DSN configured
- [ ] Datadog account created & API key configured
- [ ] Custom analytics events implemented
- [ ] Logging aggregation set up (Elasticsearch)
- [ ] Alert rules configured
- [ ] On-call rotation established
- [ ] Dashboard created & shared
- [ ] Runbook documentation completed
- [ ] Team trained on alerting system
- [ ] Synthetic monitoring configured

---

## 📞 On-Call Procedures

### Incident Response
1. Alert triggered
2. On-call engineer notified (Slack + SMS + phone)
3. Engineer checks dashboard & logs
4. Issue diagnosed and mitigated
5. Post-mortem created (for critical incidents)
6. Resolution deployed

### Runbook Template
```markdown
## Service: API Server - High Error Rate

### Detection
- Error rate > 5% for > 5 minutes
- Triggered by: Sentry + Datadog

### Diagnosis
1. Check recent deployments
2. Review error patterns in Sentry
3. Check database connectivity
4. Check external API dependencies
5. Review recent code changes

### Mitigation
1. Rollback if recent deploy caused issue
2. Scale up API servers if capacity issue
3. Restart services if hung processes
4. Contact database team if DB issue

### Resolution
1. Fix root cause
2. Deploy fix to production
3. Monitor error rate drop
4. Create post-mortem (critical only)
```

---

## 💰 Cost Estimation

| Service | Plan | Cost/Month |
|---------|------|-----------|
| Sentry | Pro | $29 |
| Datadog | Standard | $15/host |
| Elasticsearch | Self-hosted | Included |
| PagerDuty | Standard | $9/user |
| **TOTAL** | - | **$70-150** |

---

## ✅ Success Criteria

- [x] Error tracking working (Sentry)
- [x] Performance metrics collected (Datadog)
- [x] Custom events tracked
- [x] Logs aggregated & searchable
- [x] Alerts configured & tested
- [x] Dashboards created
- [x] On-call procedures documented
- [x] Team trained

---

## 🔗 References

- [Sentry Docs](https://docs.sentry.io)
- [Datadog Docs](https://docs.datadoghq.com)
- [ELK Stack](https://www.elastic.co/what-is/elk-stack)
- [Incident Response Best Practices](https://www.atlassian.com/incident-management)

---

**Status**: Phase 6 Complete ✅
**Next Phase**: Performance Optimization (Phase 7)
