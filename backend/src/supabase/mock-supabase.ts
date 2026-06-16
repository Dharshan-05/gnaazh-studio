import { Logger } from '@nestjs/common';
import * as crypto from 'crypto';

export class MockDatabase {
  private readonly logger = new Logger(MockDatabase.name);
  private store: Record<string, any[]> = {
    studio_settings: [
      {
        id: '11111111-1111-1111-1111-111111111111',
        studio_name: 'Gnaazh Studio',
        owner_name: 'Dharshan Gnaazh',
        phone: '+91 98765 43210',
        whatsapp: '+91 98765 43210',
        email: 'hello@gnaazhstudio.com',
        address: '123 Studio Street, Creative District, Mumbai, Maharashtra 400001',
        google_maps_link: 'https://maps.google.com/?q=Gnaazh+Studio+Mumbai',
        business_hours: 'Mon - Sat: 9:00 AM - 8:00 PM, Sunday: By Appointment',
        about: 'Premium photography & videography capturing life\'s most precious and cinematic moments.',
        logo_url: '/gnaazh-logo.png',
        logo_public_id: '',
        profile_photo_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
        profile_photo_public_id: '',
        hero_image_url: null,
        hero_image_public_id: null,
        hero_image_size: 72,
        instagram_url: 'https://instagram.com/gnaazhstudio',
        facebook_url: 'https://facebook.com/gnaazhstudio',
        youtube_url: 'https://youtube.com/@gnaazhstudio',
        updated_at: new Date().toISOString(),
      }
    ],
    packages: [
      {
        id: '22222222-2222-2222-2222-222222222221',
        name: 'Basic Photography',
        price: '5,000',
        description: 'Perfect for basic portrait sessions and small event photography coverages.',
        features: ["4 Hours Coverage","1 Photographer","50+ Edited Photos","Online Gallery Access"],
        featured: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: '22222222-2222-2222-2222-222222222222',
        name: 'Wedding Photography',
        price: '25,000',
        description: 'Complete full day wedding photography package with high-end candid captures.',
        features: ["Full Day Coverage","2 Photographers","200+ Candid Photos","Professionally Edited Album","Same-Day Highlights"],
        featured: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: '22222222-2222-2222-2222-222222222223',
        name: 'Wedding + Cinematic Video',
        price: '50,000',
        description: 'Our flagship ultra-premium cinematic wedding photography and videography bundle.',
        features: ["Complete Wedding Coverage","Premium Candid Photography","Cinematic Wedding Film","4K Video Quality","Highlight Reel"],
        featured: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
    ],
    gallery_items: [
      { id: '33333333-3333-3333-3333-333333333331', title: 'Sharma Wedding', category: 'Wedding Photography', type: 'photo', image_url: 'https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=600', created_at: new Date().toISOString() },
      { id: '33333333-3333-3333-3333-333333333332', title: 'Golden Hour Capture', category: 'Wedding Photography', type: 'photo', image_url: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?q=80&w=600', created_at: new Date().toISOString() },
      { id: '33333333-3333-3333-3333-333333333333', title: 'Beach Romance Shoot', category: 'Pre-Wedding Shoots', type: 'photo', image_url: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?q=80&w=600', created_at: new Date().toISOString() },
      { id: '33333333-3333-3333-3333-333333333334', title: 'Sweet Sixteen Party', category: 'Birthday Events', type: 'photo', image_url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?q=80&w=600', created_at: new Date().toISOString() },
      { id: '33333333-3333-3333-3333-333333333335', title: 'First Dance Waltz', category: 'Wedding Photography', type: 'photo', image_url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=600', created_at: new Date().toISOString() },
      { id: '33333333-3333-3333-3333-333333333336', title: 'Tech Leadership Summit', category: 'Corporate Events', type: 'photo', image_url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=600', created_at: new Date().toISOString() },
      { id: '33333333-3333-3333-3333-333333333337', title: 'Traditional Cradle Ceremony', category: 'Birthday Events', type: 'photo', image_url: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=600', created_at: new Date().toISOString() },
      { id: '33333333-3333-3333-3333-333333333338', title: 'The Ring Exchange', category: 'Wedding Photography', type: 'photo', image_url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=600', created_at: new Date().toISOString() },
      { id: '33333333-3333-3333-3333-333333333339', title: 'Cinematic Reel Highlights', category: 'Cinematic Videos', type: 'photo', image_url: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?q=80&w=600', created_at: new Date().toISOString() },
    ],
    videos: [
      { id: '44444444-4444-4444-4444-444444444441', title: 'Sharma Wedding Highlights', category: 'Wedding', video_url: 'https://www.youtube.com/embed/ysz5S6PUM-U', source_type: 'url', created_at: new Date().toISOString() },
      { id: '44444444-4444-4444-4444-444444444442', title: 'Pre-Wedding - Beach Romance', category: 'Pre-Wedding', video_url: 'https://www.youtube.com/embed/ysz5S6PUM-U', source_type: 'url', created_at: new Date().toISOString() },
      { id: '44444444-4444-4444-4444-444444444443', title: 'Kapoor Wedding Cinematic', category: 'Wedding', video_url: 'https://www.youtube.com/embed/ysz5S6PUM-U', source_type: 'url', created_at: new Date().toISOString() },
    ],
    reviews: [
      { id: '55555555-5555-5555-5555-555555555551', customer_name: 'Priya & Rahul', event_type: 'Wedding Photography', rating: 5, review: 'Amazing wedding coverage. The photos and videos were beautiful and delivered on time. Gnaazh Studio truly captured the essence of our special day. We couldn\'t have asked for better!', status: 'Approved', created_at: new Date(Date.now() - 86400000).toISOString(), updated_at: new Date(Date.now() - 86400000).toISOString() },
      { id: '55555555-5555-5555-5555-555555555552', customer_name: 'Anita Sharma', event_type: 'Pre-Wedding Shoot', rating: 5, review: 'Professional team and very creative output. They made us feel so comfortable during the shoot. Highly recommended for anyone looking for quality work.', status: 'Approved', created_at: new Date(Date.now() - 3 * 86400000).toISOString(), updated_at: new Date(Date.now() - 3 * 86400000).toISOString() },
      { id: '55555555-5555-5555-5555-555555555553', customer_name: 'Vikram & Meera', event_type: 'Wedding + Videography', rating: 5, review: 'They captured our wedding day perfectly. Excellent editing and album quality. The cinematic video still gives us goosebumps every time we watch it.', status: 'Approved', created_at: new Date(Date.now() - 5 * 86400000).toISOString(), updated_at: new Date(Date.now() - 5 * 86400000).toISOString() },
      { id: '55555555-5555-5555-5555-555555555554', customer_name: 'Ananya & Rohan', event_type: 'Wedding Videography', rating: 5, review: 'The cinematic video of our wedding is something we watch over and over. Truly a work of art.', status: 'Pending', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      { id: '55555555-5555-5555-5555-555555555555', customer_name: 'Kavitha & Raj', event_type: 'Wedding Photography', rating: 4, review: 'Great work by the team. Very professional and the photos came out beautiful.', status: 'Pending', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    ],
    inquiries: [
      { id: '66666666-6666-6666-6666-666666666661', name: 'Priya Sharma', phone: '+91 98765 43210', email: 'priya@example.com', event_type: 'Wedding Photography', message: 'Hi, we are looking for a photographer for our wedding in March. Please share your availability and packages.', status: 'New', created_at: new Date().toISOString() },
      { id: '66666666-6666-6666-6666-666666666662', name: 'Vikram & Sneha', phone: '+91 87654 32109', email: 'vikram@example.com', event_type: 'Pre-Wedding Shoot', message: 'We would like to book a pre-wedding shoot at a beach location. Do you travel to Goa?', status: 'Contacted', created_at: new Date().toISOString() }
    ],
    admin_audit_logs: []
  };

  async runQuery(queryState: any): Promise<any> {
    const { table, action, payload, filters, orderCol, orderAscending, limitCount, rangeFrom, rangeTo, isSingle, isMaybeSingle } = queryState;

    if (!this.store[table]) {
      this.store[table] = [];
    }

    let list = [...this.store[table]];

    // Apply filters
    for (const filter of filters) {
      list = list.filter(filter);
    }

    // Apply ordering
    if (orderCol) {
      list.sort((a: any, b: any) => {
        let valA = a[orderCol];
        let valB = b[orderCol];
        if (typeof valA === 'string' && typeof valB === 'string') {
          return orderAscending ? valA.localeCompare(valB) : valB.localeCompare(valA);
        }
        return orderAscending ? (valA < valB ? -1 : 1) : (valA > valB ? -1 : 1);
      });
    }

    this.logger.log(`Mock DB Operation: ${action.toUpperCase()} on table "${table}" (Result Count: ${list.length})`);

    if (action === 'select') {
      let result = list;
      if (rangeFrom !== undefined && rangeTo !== undefined) {
        result = result.slice(rangeFrom, rangeTo + 1);
      }
      if (limitCount !== undefined) {
        result = result.slice(0, limitCount);
      }

      if (isSingle) {
        if (result.length === 0) {
          throw new Error('No rows found');
        }
        return result[0];
      }
      if (isMaybeSingle) {
        return result.length === 0 ? null : result[0];
      }
      return result;
    }

    if (action === 'insert') {
      const items = Array.isArray(payload) ? payload : [payload];
      const inserted: any[] = [];
      for (const item of items) {
        const newItem = {
          id: crypto.randomUUID(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          ...item,
        };
        this.store[table].push(newItem);
        inserted.push(newItem);
      }
      return isSingle ? inserted[0] : inserted;
    }

    if (action === 'update') {
      const updated: any[] = [];
      for (let i = 0; i < this.store[table].length; i++) {
        const row = this.store[table][i];
        let match = true;
        for (const filter of filters) {
          if (!filter(row)) {
            match = false;
            break;
          }
        }
        if (match) {
          this.store[table][i] = {
            ...row,
            ...payload,
            updated_at: new Date().toISOString(),
          };
          updated.push(this.store[table][i]);
        }
      }
      if (isSingle) {
        if (updated.length === 0) {
          throw new Error('No rows updated');
        }
        return updated[0];
      }
      return updated;
    }

    if (action === 'delete') {
      const remaining: any[] = [];
      const deleted: any[] = [];
      for (const row of this.store[table]) {
        let match = true;
        for (const filter of filters) {
          if (!filter(row)) {
            match = false;
            break;
          }
        }
        if (match) {
          deleted.push(row);
        } else {
          remaining.push(row);
        }
      }
      this.store[table] = remaining;
      return deleted;
    }

    throw new Error(`Unsupported action: ${action}`);
  }
}

export class MockQueryBuilder {
  private filters: ((row: any) => boolean)[] = [];
  private orderCol?: string;
  private orderAscending: boolean = true;
  private limitCount?: number;
  private rangeFrom?: number;
  private rangeTo?: number;
  private isSingle: boolean = false;
  private isMaybeSingle: boolean = false;
  private action: 'select' | 'insert' | 'update' | 'delete' = 'select';
  private payload: any = null;

  constructor(private table: string, private mockDb: MockDatabase) {}

  select(columns?: string) {
    this.action = 'select';
    return this;
  }
  insert(values: any) {
    this.action = 'insert';
    this.payload = values;
    return this;
  }
  update(values: any) {
    this.action = 'update';
    this.payload = values;
    return this;
  }
  delete() {
    this.action = 'delete';
    return this;
  }
  eq(column: string, value: any) {
    this.filters.push((row: any) => row[column] === value);
    return this;
  }
  neq(column: string, value: any) {
    this.filters.push((row: any) => row[column] !== value);
    return this;
  }
  order(column: string, options?: { ascending?: boolean }) {
    this.orderCol = column;
    this.orderAscending = options?.ascending ?? true;
    return this;
  }
  limit(count: number) {
    this.limitCount = count;
    return this;
  }
  range(from: number, to: number) {
    this.rangeFrom = from;
    this.rangeTo = to;
    return this;
  }
  single() {
    this.isSingle = true;
    return this;
  }
  maybeSingle() {
    this.isMaybeSingle = true;
    return this;
  }

  then(resolve: any, reject: any) {
    return this.execute().then(resolve, reject);
  }

  async execute() {
    try {
      const data = await this.mockDb.runQuery({
        table: this.table,
        action: this.action,
        payload: this.payload,
        filters: this.filters,
        orderCol: this.orderCol,
        orderAscending: this.orderAscending,
        limitCount: this.limitCount,
        rangeFrom: this.rangeFrom,
        rangeTo: this.rangeTo,
        isSingle: this.isSingle,
        isMaybeSingle: this.isMaybeSingle,
      });
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: { message: err.message } };
    }
  }
}

export class MockAuth {
  async signInWithPassword(credentials: any) {
    return {
      data: {
        session: {
          access_token: 'mock_access_token_jwt_style',
          expires_in: 3600
        },
        user: {
          id: 'admin-user-id',
          email: credentials.email
        }
      },
      error: null
    };
  }

  async getUser(token: string) {
    if (token.startsWith('mock_access_token')) {
      return {
        data: {
          user: {
            id: 'admin-user-id',
            email: 'admin@gnaazhstudio.com'
          }
        },
        error: null
      };
    }
    return {
      data: { user: null },
      error: { message: 'Active session has expired or token is invalid.' }
    };
  }

  async setSession(session: any) {
    return {
      data: { session },
      error: null
    };
  }
}

export class MockSupabaseClient {
  public auth = new MockAuth();

  constructor(private mockDb: MockDatabase) {}

  from(table: string) {
    return new MockQueryBuilder(table, this.mockDb);
  }
}
