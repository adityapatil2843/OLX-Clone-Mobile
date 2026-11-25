import appConfig from '../app.json';
import * as fs from 'fs';
import * as path from 'path';

describe('Reels Deep Linking & Share URL Validation', () => {
  describe('Share URL Format', () => {
    function generateSharePayload(item: { id: string; title?: string | null; caption?: string | null }) {
      const shareTitle = item.title || item.caption || 'Product Reel';
      const reelUrl = `https://bazarr360.in/reels/${item.id}`;
      return {
        title: shareTitle,
        url: reelUrl,
        message: `Watch this product reel: "${shareTitle}" on Bazarr 360!\n${reelUrl}`,
      };
    }

    test('generates expected https deep-link URL with correct host and path', () => {
      const sampleReel = {
        id: 'clx-sample-12345',
        title: 'Fresh Mangoes Video Reel',
        caption: null,
      };

      const payload = generateSharePayload(sampleReel);

      expect(payload.url).toBe('https://bazarr360.in/reels/clx-sample-12345');
      expect(payload.message).toContain('https://bazarr360.in/reels/clx-sample-12345');
      expect(payload.message).toContain('Fresh Mangoes Video Reel');
    });

    test('falls back to caption when title is absent', () => {
      const sampleReel = {
        id: 'clx-sample-999',
        title: null,
        caption: 'Handmade terracotta vase',
      };

      const payload = generateSharePayload(sampleReel);
      expect(payload.message).toContain('Handmade terracotta vase');
      expect(payload.url).toBe('https://bazarr360.in/reels/clx-sample-999');
    });

    test('falls back to default title when both title and caption are absent', () => {
      const sampleReel = {
        id: 'clx-sample-empty',
        title: null,
        caption: null,
      };

      const payload = generateSharePayload(sampleReel);
      expect(payload.message).toContain('Product Reel');
      expect(payload.url).toBe('https://bazarr360.in/reels/clx-sample-empty');
    });
  });

  describe('Deep Link ID Validation Logic', () => {
    function validateReelId(id: unknown): { isValid: boolean; sanitizedId: string } {
      if (typeof id !== 'string') {
        return { isValid: false, sanitizedId: '' };
      }
      const trimmed = id.trim();
      return { isValid: trimmed.length > 0, sanitizedId: trimmed };
    }

    test('validates non-empty string ID', () => {
      expect(validateReelId('reel-abc-123')).toEqual({ isValid: true, sanitizedId: 'reel-abc-123' });
      expect(validateReelId('  reel-xyz-789  ')).toEqual({ isValid: true, sanitizedId: 'reel-xyz-789' });
    });

    test('rejects empty, whitespace, or undefined ID', () => {
      expect(validateReelId('')).toEqual({ isValid: false, sanitizedId: '' });
      expect(validateReelId('   ')).toEqual({ isValid: false, sanitizedId: '' });
      expect(validateReelId(undefined)).toEqual({ isValid: false, sanitizedId: '' });
      expect(validateReelId(null)).toEqual({ isValid: false, sanitizedId: '' });
    });
  });

  describe('Expo app.json Deep Linking Configuration', () => {
    const { expo } = appConfig;

    test('preserves custom scheme "bazaar360"', () => {
      expect(expo.scheme).toBe('bazaar360');
    });

    test('configures Android intent filter for https://bazarr360.in/reels', () => {
      expect(expo.android).toBeDefined();
      expect(expo.android.package).toBe('com.bazaar360.app');
      expect(expo.android.intentFilters).toBeDefined();

      const reelsFilter = expo.android.intentFilters?.find((filter: any) =>
        filter.data?.some(
          (d: any) => d.scheme === 'https' && d.host === 'bazarr360.in' && d.pathPrefix === '/reels'
        )
      );

      expect(reelsFilter).toBeDefined();
      expect(reelsFilter!.action).toBe('VIEW');
      expect(reelsFilter!.autoVerify).toBe(true);
      expect(reelsFilter!.category).toContain('BROWSABLE');
      expect(reelsFilter!.category).toContain('DEFAULT');
    });

    test('configures iOS associated domains for applinks:bazarr360.in', () => {
      expect(expo.ios).toBeDefined();
      expect(expo.ios.bundleIdentifier).toBe('com.bazaar360.app');
      expect(expo.ios.associatedDomains).toBeDefined();
      expect(expo.ios.associatedDomains).toContain('applinks:bazarr360.in');
    });
  });

  describe('Domain Verification Files Verification', () => {
    test('assetlinks.json has valid Android package and placeholder structure', () => {
      const assetlinksPath = path.resolve(__dirname, '../../client/public/.well-known/assetlinks.json');
      expect(fs.existsSync(assetlinksPath)).toBe(true);

      const content = JSON.parse(fs.readFileSync(assetlinksPath, 'utf8'));
      expect(Array.isArray(content)).toBe(true);
      expect(content[0].relation).toContain('delegate_permission/common.handle_all_urls');
      expect(content[0].target.package_name).toBe('com.bazaar360.app');
      expect(content[0].target.namespace).toBe('android_app');
    });

    test('apple-app-site-association has valid structure with /reels/* path', () => {
      const aasaPath = path.resolve(__dirname, '../../client/public/.well-known/apple-app-site-association');
      expect(fs.existsSync(aasaPath)).toBe(true);

      const content = JSON.parse(fs.readFileSync(aasaPath, 'utf8'));
      expect(content.applinks).toBeDefined();
      expect(content.applinks.details[0].appID).toContain('com.bazaar360.app');
      expect(content.applinks.details[0].paths).toContain('/reels/*');
    });
  });
});
