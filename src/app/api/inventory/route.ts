import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { inventory, products, locations } from '@/lib/db/schema';
import { eq, and, asc, desc, sql } from 'drizzle-orm';
import { getAuth } from '@clerk/nextjs/server';
import { z } from 'zod';

const inventoryAdjustmentSchema = z.object({
  productId: z.string().uuid(),
  locationId: z.string().uuid(),
  quantity: z.number().int(),
  reason: z.string().min(1, 'Reason is required'),
});

export async function GET(request: NextRequest) {
  try {
    const { userId } = getAuth(request);
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const lowStockOnly = searchParams.get('lowStockOnly') === 'true';
    const locationId = searchParams.get('locationId');

    // Build the query
    let query = db
      .select({
        id: inventory.id,
        productId: inventory.productId,
        locationId: inventory.locationId,
        quantity: inventory.quantity,
        reservedQuantity: inventory.reservedQuantity,
        lastUpdated: inventory.lastUpdated,
        productName: products.name,
        productSku: products.sku,
        productMinStock: products.minStockLevel,
        productReorderPoint: products.reorderPoint,
        locationName: locations.name,
      })
      .from(inventory)
      .leftJoin(products, eq(inventory.productId, products.id))
      .leftJoin(locations, eq(inventory.locationId, locations.id))
      .orderBy(desc(inventory.lastUpdated));

    // Apply location filter
    if (locationId) {
      query = query.where(eq(inventory.locationId, locationId));
    }

    // Apply low stock filter
    if (lowStockOnly) {
      query = query.where(
        sql`${inventory.quantity} <= ${products.minStockLevel}`
      );
    }

    const inventoryItems = await query;

    return NextResponse.json(inventoryItems);
  } catch (error) {
    console.error('Error fetching inventory:', error);
    return NextResponse.json(
      { error: 'Failed to fetch inventory' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = getAuth(request);
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = inventoryAdjustmentSchema.parse(body);

    // Verify product and location exist
    const [product, location] = await Promise.all([
      db
        .select()
        .from(products)
        .where(eq(products.id, validatedData.productId))
        .limit(1),
      db
        .select()
        .from(locations)
        .where(eq(locations.id, validatedData.locationId))
        .limit(1),
    ]);

    if (!product.length || !location.length) {
      return NextResponse.json(
        { error: 'Product or location not found' },
        { status: 404 }
      );
    }

    // Check if inventory record exists
    const existingInventory = await db
      .select()
      .from(inventory)
      .where(
        and(
          eq(inventory.productId, validatedData.productId),
          eq(inventory.locationId, validatedData.locationId)
        )
      )
      .limit(1);

    let result;
    if (existingInventory.length > 0) {
      // Update existing inventory
      result = await db
        .update(inventory)
        .set({
          quantity: sql`${inventory.quantity} + ${validatedData.quantity}`,
          lastUpdated: new Date(),
        })
        .where(
          and(
            eq(inventory.productId, validatedData.productId),
            eq(inventory.locationId, validatedData.locationId)
          )
        )
        .returning();
    } else {
      // Create new inventory record
      result = await db
        .insert(inventory)
        .values({
          productId: validatedData.productId,
          locationId: validatedData.locationId,
          quantity: validatedData.quantity,
        })
        .returning();
    }

    // Log the adjustment for audit trail
    console.log(
      `Inventory adjustment: User ${userId}, Product ${validatedData.productId}, Location ${validatedData.locationId}, Quantity ${validatedData.quantity}, Reason: ${validatedData.reason}`
    );

    return NextResponse.json(result[0], { status: 201 });
  } catch (error) {
    console.error('Error adjusting inventory:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid data', details: error.errors },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to adjust inventory' },
      { status: 500 }
    );
  }
}