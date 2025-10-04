import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { products, categories, suppliers } from '@/lib/db/schema';
import { createProductSchema } from '@/schemas';
import { eq, ilike, and, asc } from 'drizzle-orm';
import { getAuth } from '@clerk/nextjs/server';

export async function GET(request: NextRequest) {
  try {
    const { userId } = getAuth(request);
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category');
    const active = searchParams.get('active');

    // Build the query
    let query = db
      .select({
        id: products.id,
        name: products.name,
        sku: products.sku,
        description: products.description,
        unitPrice: products.unitPrice,
        categoryId: products.categoryId,
        supplierId: products.supplierId,
        minStockLevel: products.minStockLevel,
        reorderPoint: products.reorderPoint,
        isActive: products.isActive,
        createdAt: products.createdAt,
        updatedAt: products.updatedAt,
        categoryName: categories.name,
        supplierName: suppliers.companyName,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .leftJoin(suppliers, eq(products.supplierId, suppliers.id))
      .orderBy(asc(products.name));

    // Apply search filter
    if (search) {
      query = query.where(ilike(products.name, `%${search}%`));
    }

    // Apply category filter
    if (category) {
      query = query.where(eq(products.categoryId, category));
    }

    // Apply active filter
    if (active) {
      query = query.where(eq(products.isActive, active === 'true'));
    }

    const allProducts = await query;
    const total = allProducts.length;
    const paginatedProducts = allProducts.slice(
      (page - 1) * limit,
      page * limit
    );

    return NextResponse.json({
      data: paginatedProducts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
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
    const validatedData = createProductSchema.parse(body);

    // Check if SKU already exists
    const existingProduct = await db
      .select()
      .from(products)
      .where(eq(products.sku, validatedData.sku));

    if (existingProduct.length > 0) {
      return NextResponse.json(
        { error: 'Product with this SKU already exists' },
        { status: 409 }
      );
    }

    const newProduct = await db
      .insert(products)
      .values({
        ...validatedData,
        unitPrice: validatedData.unitPrice || null,
        minStockLevel: validatedData.minStockLevel || 0,
        reorderPoint: validatedData.reorderPoint || 0,
      })
      .returning();

    return NextResponse.json(newProduct[0], { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    
    if (error instanceof Error && 'fieldErrors' in error) {
      return NextResponse.json(
        { error: 'Invalid data', details: error },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    );
  }
}