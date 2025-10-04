import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { 
  requests, 
  requestItems, 
  products, 
  departments, 
  users,
  inventory 
} from '@/lib/db/schema';
import { createRequestSchema, updateRequestSchema } from '@/schemas';
import { 
  eq, 
  and, 
  asc, 
  desc, 
  inArray,
  sql 
} from 'drizzle-orm';
import { getAuth } from '@clerk/nextjs/server';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: NextRequest) {
  try {
    const { userId } = getAuth(request);
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');
    const departmentId = searchParams.get('departmentId');
    const userIdParam = searchParams.get('userId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    // Get user role to determine access level
    const currentUser = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!currentUser.length) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Build the query
    let query = db
      .select({
        id: requests.id,
        requesterId: requests.requesterId,
        departmentId: requests.departmentId,
        status: requests.status,
        priority: requests.priority,
        requestedDate: requests.requestedDate,
        requiredDate: requests.requiredDate,
        approvedBy: requests.approvedBy,
        approvedDate: requests.approvedDate,
        totalCost: requests.totalCost,
        notes: requests.notes,
        requesterName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`.as('requesterName'),
        departmentName: departments.name,
        approverName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`.as('approverName'),
      })
      .from(requests)
      .leftJoin(users, eq(requests.requesterId, users.id))
      .leftJoin(departments, eq(requests.departmentId, departments.id))
      .orderBy(desc(requests.requestedDate));

    // Apply filters based on user role
    if (currentUser[0].role === 'employee') {
      // Employees can only see their own requests
      query = query.where(eq(requests.requesterId, userId));
    } else if (currentUser[0].role === 'manager') {
      // Managers can see requests from their department
      query = query.where(eq(requests.departmentId, currentUser[0].departmentId));
    } else if (currentUser[0].role === 'admin' || currentUser[0].role === 'procurement') {
      // Admins and procurement can see all requests
      // Apply additional filters if specified
      if (status) {
        query = query.where(eq(requests.status, status));
      }
      if (departmentId) {
        query = query.where(eq(requests.departmentId, departmentId));
      }
      if (userIdParam) {
        query = query.where(eq(requests.requesterId, userIdParam));
      }
    }

    const allRequests = await query;
    const total = allRequests.length;
    const paginatedRequests = allRequests.slice(
      (page - 1) * limit,
      page * limit
    );

    // For each request, fetch the items
    const requestsWithItems = await Promise.all(
      paginatedRequests.map(async (request) => {
        const items = await db
          .select({
            id: requestItems.id,
            productId: requestItems.productId,
            productName: products.name,
            quantity: requestItems.quantity,
            unitPrice: requestItems.unitPrice,
            totalPrice: requestItems.totalPrice,
          })
          .from(requestItems)
          .leftJoin(products, eq(requestItems.productId, products.id))
          .where(eq(requestItems.requestId, request.id));

        return {
          ...request,
          items,
        };
      })
    );

    return NextResponse.json({
      data: requestsWithItems,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching requests:', error);
    return NextResponse.json(
      { error: 'Failed to fetch requests' },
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
    const validatedData = createRequestSchema.parse(body);

    // Verify user exists and get department
    const requester = await db
      .select({ departmentId: users.departmentId, email: users.email })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!requester.length) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Start transaction
    const result = await db.transaction(async (tx) => {
      // Create the request
      const newRequest = await tx
        .insert(requests)
        .values({
          requesterId: userId,
          departmentId: validatedData.departmentId || requester[0].departmentId,
          priority: validatedData.priority,
          requiredDate: validatedData.requiredDate ? new Date(validatedData.requiredDate) : null,
          notes: validatedData.notes,
          status: 'pending', // Default to pending
        })
        .returning();

      // Calculate total cost and create request items
      let totalCost = 0;
      const requestItemsData = [];

      for (const item of validatedData.items) {
        // Get product information
        const product = await tx
          .select({ name: products.name, unitPrice: products.unitPrice })
          .from(products)
          .where(eq(products.id, item.productId))
          .limit(1);

        if (!product.length) {
          throw new Error(`Product with ID ${item.productId} not found`);
        }

        // Calculate item price if not provided
        const unitPrice = item.unitPrice 
          ? parseFloat(item.unitPrice) 
          : (product[0].unitPrice ? parseFloat(product[0].unitPrice) : 0);
        const totalPrice = unitPrice * item.quantity;

        requestItemsData.push({
          requestId: newRequest[0].id,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: unitPrice.toString(),
          totalPrice: totalPrice.toString(),
        });

        totalCost += totalPrice;
      }

      // Insert request items
      await tx.insert(requestItems).values(requestItemsData);

      // Update request with total cost
      const updatedRequest = await tx
        .update(requests)
        .set({ totalCost: totalCost.toString() })
        .where(eq(requests.id, newRequest[0].id))
        .returning();

      return updatedRequest[0];
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('Error creating request:', error);
    
    if (error instanceof Error && 'fieldErrors' in error) {
      return NextResponse.json(
        { error: 'Invalid data', details: error },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to create request' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { userId } = getAuth(request);
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = updateRequestSchema.parse(body);

    // Verify user can approve requests (must be manager or admin)
    const currentUser = await db
      .select({ role: users.role, departmentId: users.departmentId })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!currentUser.length) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get the request to check if user has permission to approve
    const requestToApprove = await db
      .select({ departmentId: requests.departmentId, status: requests.status })
      .from(requests)
      .where(eq(requests.id, validatedData.id))
      .limit(1);

    if (!requestToApprove.length) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    // Only admin or manager of the same department can approve
    if (
      currentUser[0].role !== 'admin' &&
      !(currentUser[0].role === 'manager' && 
        currentUser[0].departmentId === requestToApprove[0].departmentId)
    ) {
      return NextResponse.json({ error: 'Not authorized to approve this request' }, { status: 403 });
    }

    // Update the request
    const updatedRequest = await db
      .update(requests)
      .set({
        status: validatedData.status,
        approvedBy: validatedData.approvedBy || userId,
        approvedDate: validatedData.approvedDate ? new Date(validatedData.approvedDate) : new Date(),
      })
      .where(eq(requests.id, validatedData.id))
      .returning();

    // If approved, update inventory
    if (validatedData.status === 'approved' || validatedData.status === 'fulfilled') {
      // Get request items to update inventory
      const items = await db
        .select()
        .from(requestItems)
        .where(eq(requestItems.requestId, validatedData.id));

      for (const item of items) {
        // Update inventory by reducing the quantity
        await db
          .update(inventory)
          .set({
            quantity: sql`${inventory.quantity} - ${item.quantity}`,
          })
          .where(eq(inventory.productId, item.productId));
      }
    }

    return NextResponse.json(updatedRequest[0]);
  } catch (error) {
    console.error('Error updating request:', error);
    
    if (error instanceof Error && 'fieldErrors' in error) {
      return NextResponse.json(
        { error: 'Invalid data', details: error },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to update request' },
      { status: 500 }
    );
  }
}