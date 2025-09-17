# Chakra Open - Production Deployment Plan

GitLab repo access token: glpat-BKpCl0MJh3gjYQBVYh0cBm86MQp1OmhxenJ4Cw.01.1200i84dd

## 🎯 Deployment Overview

This document provides a step-by-step guide to deploy the Chakra Open book recommendation platform to production using Vercel hosting and Neon database.

**Target**: Deploy to `chakraopen.co` domain on Vercel
**Database**: Connect existing Neon PostgreSQL database
**Timeline**: 30-45 minutes for complete setup

---

## 📋 Prerequisites Checklist

- [x] Neon database account with populated data
- [x] Neon database connection string
- [x] Vercel account
- [x] Custom domain: `chakraopen.co`
- [x] GitHub repository with latest code

---

## 🚀 Phase 1: Vercel Project Setup

### Step 1: Create Vercel Account & Project

1. **Visit [vercel.com](https://vercel.com) and sign up/login**
2. **Click "New Project"**
3. **Import your GitLab repository**
   - Select "Import Git Repository"
   - Choose GitLab as your Git provider
   - Authorize Vercel to access your GitLab account
   - Select your `chakra-open-prd` repository
   - Vercel will auto-detect Next.js framework
   - Click "Deploy" (we'll configure environment variables next)

### Step 2: Initial Project Configuration

1. **Project Settings → General**
   - Project Name: `chakra-open`
   - Framework Preset: Next.js
   - Root Directory: `./` (leave as default)
   - Build Command: `npm run build` (auto-detected)
   - Output Directory: `.next` (auto-detected)
   - Install Command: `npm ci` (auto-detected)

2. **Domain Configuration**
   - Go to "Domains" section
   - Add your custom domain: `chakraopen.co`
   - Vercel will provide DNS configuration instructions

---

## 📋 Phase 2: Database Connection Setup

### Step 1: Verify Neon Database

1. **Confirm your Neon database is running**
2. **Copy your production connection string**
   - Format: `postgresql://username:password@host/database?sslmode=require`
   - Ensure it's the production database, not development

### Step 2: Test Database Connection Locally

```bash
# Set production database URL locally (temporarily)
export DATABASE_URL="your-neon-production-connection-string"

# Test connection
npm run test:unit:run -- tests/db/test-db.ts

# If successful, you should see: "✅ Database connection successful!"
```

### Step 3: Run Production Database Migrations

```bash
# Ensure you're using production database
export DATABASE_URL="your-neon-production-connection-string"

# Run migrations to ensure schema is up-to-date
npm run db:migrate

# Verify no errors occurred
echo "Migrations completed successfully"
```

---

## 🔧 Phase 3: Environment Variables Configuration

### Step 1: Vercel Environment Variables

1. **Go to Project Settings → Environment Variables**
2. **Add the following variables:**

```bash
# Required Variables
DATABASE_URL = "your-neon-production-connection-string"
NODE_ENV = "production"
LOG_LEVEL = "info"
```

3. **Environment Selection:**
   - Select "Production" for all variables
   - Optionally add to "Preview" if you want staging environments

### Step 2: Verify Environment Variables

1. **Redeploy the project** (Vercel will automatically redeploy when env vars change)
2. **Check deployment logs** to ensure variables are loaded
3. **Test database connection** via your deployed API

---

## 🌐 Phase 4: Domain Configuration

### Step 1: DNS Configuration

1. **Go to your domain registrar** (where you bought `chakraopen.co`)
2. **Update DNS records** as instructed by Vercel:

```bash
# Typical Vercel DNS configuration:
Type: A
Name: @
Value: 76.76.19.76

Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

3. **Wait for DNS propagation** (can take up to 48 hours, usually 15-30 minutes)

### Step 2: SSL Certificate

1. **Vercel automatically provisions SSL certificates**
2. **Verify HTTPS is working** once DNS propagates
3. **Test both `chakraopen.co` and `www.chakraopen.co`**

---

## 🚀 Phase 5: Production Deployment

### Step 1: Trigger Production Build

1. **Push any final changes to your main branch**
2. **Vercel will automatically build and deploy**
3. **Monitor build logs** for any errors

### Step 2: Verify Deployment

1. **Check all API endpoints:**
```bash
# Test database connection
curl https://chakraopen.co/api/test-db

# Test books API
curl https://chakraopen.co/api/books?pageSize=3

# Test people API
curl https://chakraopen.co/api/people?pageSize=3

# Test categories API
curl https://chakraopen.co/api/categories
```

2. **Expected responses:**
   - Database test: `{"status":"connected","timestamp":"...","database":"postgresql"}`
   - Books API: JSON with book data
   - People API: JSON with people data
   - Categories API: JSON with category data

### Step 3: Frontend Verification

1. **Visit `https://chakraopen.co`**
2. **Test key functionality:**
   - Homepage loads with book recommendations
   - Navigation between pages works
   - Search functionality (if implemented)
   - Mobile responsiveness
   - Image loading from Cloudinary

---

## 📊 Phase 6: Monitoring & Analytics Setup

### Step 1: Vercel Built-in Monitoring

1. **Web Analytics** (Project Settings → Analytics)
   - Enable to track page views and user behavior
   - Free tier available

2. **Speed Insights** (Project Settings → Speed Insights)
   - Monitor Core Web Vitals
   - Performance tracking

3. **Function Logs** (Deployments → View Function Logs)
   - Monitor API route performance
   - Error tracking

### Step 2: Recommended Additional Monitoring

1. **Error Tracking with Sentry**
   ```bash
   # Install Sentry
   npm install @sentry/nextjs
   
   # Add to your Next.js config
   # (I'll provide detailed setup if you want this)
   ```

2. **Uptime Monitoring**
   - **Option A**: UptimeRobot (free tier)
   - **Option B**: Vercel's built-in uptime monitoring

### Step 3: Performance Monitoring

1. **Vercel Analytics Dashboard**
   - Page load times
   - User experience metrics
   - Geographic performance

2. **Database Performance**
   - Monitor Neon dashboard for query performance
   - Set up alerts for slow queries

---

## 🔒 Phase 7: Security & Performance

### Step 1: Security Headers

Your app already includes security headers via middleware:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`

### Step 2: Rate Limiting

Your app includes rate limiting:
- General API: 100 requests/minute
- Search endpoints: 60 requests/minute
- Database test: 10 requests/minute

### Step 3: Performance Optimization

2. **Caching Strategy**
   - Vercel Edge Network caching
   - Database query optimization

---

## 📈 Phase 9: Post-Deployment Maintenance

### Step 1: Regular Monitoring

1. **Daily checks:**
   - Vercel deployment status
   - Database connection health
   - API response times

2. **Weekly checks:**
   - Performance metrics review
   - Error rate analysis
   - User analytics review

### Step 2: Database Maintenance

1. **Monitor Neon dashboard:**
   - Connection pool usage
   - Query performance
   - Storage usage

2. **Regular backups:**
   - Neon provides automatic backups
   - Consider manual backup scripts if needed

### Step 3: Application Updates

1. **Deployment workflow:**
   - Push to main branch → automatic Vercel deployment
   - Test in production environment
   - Monitor for any issues

---

## 🚨 Troubleshooting Guide

### Common Issues & Solutions

#### Issue: Database Connection Failed
```bash
# Check environment variables in Vercel
# Verify DATABASE_URL format
# Test connection locally with production URL
```

#### Issue: Build Failures
```bash
# Check build logs in Vercel dashboard
# Verify all dependencies are in package.json
# Check for TypeScript compilation errors
```

#### Issue: Domain Not Working
```bash
# Verify DNS propagation (can take 48 hours)
# Check SSL certificate status
# Test with and without www prefix
```

#### Issue: API Routes Returning 500
```bash
# Check function logs in Vercel
# Verify environment variables are set
# Test database connection
```

---

## 📞 Support & Resources

### Vercel Resources
- [Vercel Documentation](https://vercel.com/docs)
- [Vercel Support](https://vercel.com/support)
- [Vercel Community](https://github.com/vercel/vercel/discussions)

### Neon Resources
- [Neon Documentation](https://neon.com/docs)
- [Neon Support](https://neon.com/support)

### Application Resources
- Check `docs/` folder for detailed technical documentation
- Review `docs/DEPLOYMENT.md` for additional deployment options

---

## ✅ Deployment Checklist

- [ ] Vercel project created and connected to GitHub
- [ ] Environment variables configured in Vercel
- [ ] Database connection tested locally with production URL
- [ ] Production database migrations completed
- [ ] Domain DNS configured and propagated
- [ ] SSL certificate provisioned
- [ ] Application deployed successfully
- [ ] All API endpoints responding correctly
- [ ] Frontend functionality verified
- [ ] Monitoring and analytics enabled
- [ ] Performance testing completed
- [ ] Cross-browser testing completed
- [ ] Documentation updated with production URLs

---

**Estimated Time**: 30-45 minutes for initial setup
**Maintenance**: 15-30 minutes weekly for monitoring
**Next Steps**: Begin with Phase 1 (Vercel Project Setup)

---

*Last Updated: [Current Date]*
*Deployment Target: chakraopen.co*
*Platform: Vercel + Neon*
