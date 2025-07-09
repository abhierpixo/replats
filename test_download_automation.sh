#!/bin/bash

RESUME_ID=26
BASE_URL="http://localhost:5000"

echo "🧪 STARTING COMPREHENSIVE DOWNLOAD AUTOMATION TEST"
echo "================================================="
echo "Testing Resume ID: $RESUME_ID"
echo "Testing PDF and DOCX download formats"
echo ""

# Step 1: Check analysis status
echo "📋 Step 1: Checking analysis status..."
curl -s "$BASE_URL/api/analysis/$RESUME_ID" > analysis_status.json
status=$(grep -o '"status":"[^"]*"' analysis_status.json | cut -d'"' -f4)
echo "Current status: $status"

if [ "$status" != "completed" ]; then
    echo "⏳ Waiting for analysis to complete..."
    for i in {1..30}; do
        sleep 2
        curl -s "$BASE_URL/api/analysis/$RESUME_ID" > analysis_status.json
        status=$(grep -o '"status":"[^"]*"' analysis_status.json | cut -d'"' -f4)
        echo "Check $i: Status = $status"
        if [ "$status" = "completed" ]; then
            break
        fi
    done
fi

if [ "$status" != "completed" ]; then
    echo "❌ Analysis not completed within timeout. Current status: $status"
    exit 1
fi

echo "✅ Analysis completed successfully!"
echo ""

# Step 2: Simulate payment
echo "💳 Step 2: Simulating payment..."
payment_response=$(curl -s -X POST "$BASE_URL/api/simulate-payment" \
    -H "Content-Type: application/json" \
    -d "{\"resumeId\": $RESUME_ID}")
echo "Payment response: $payment_response"

# Verify payment status
curl -s "$BASE_URL/api/analysis/$RESUME_ID" > payment_status.json
is_paid=$(grep -o '"isPaid":[^,}]*' payment_status.json | cut -d':' -f2)
echo "Payment verified: isPaid = $is_paid"
echo ""

# Step 3: Test PDF download
echo "📄 Step 3: Testing PDF download..."
pdf_response=$(curl -s -X POST "$BASE_URL/api/generate-improved-resume/$RESUME_ID" \
    -H "Content-Type: application/json" \
    -d '{"format": "pdf"}')
echo "PDF download response:"
echo "$pdf_response" | head -c 200
echo "..."
echo ""

# Step 4: Test DOCX download
echo "📝 Step 4: Testing DOCX download..."
docx_response=$(curl -s -X POST "$BASE_URL/api/generate-improved-resume/$RESUME_ID" \
    -H "Content-Type: application/json" \
    -d '{"format": "docx"}')
echo "DOCX download response:"
echo "$docx_response" | head -c 200
echo "..."
echo ""

# Step 5: Test TXT download (fallback)
echo "📃 Step 5: Testing TXT download..."
txt_response=$(curl -s -X POST "$BASE_URL/api/generate-improved-resume/$RESUME_ID" \
    -H "Content-Type: application/json" \
    -d '{"format": "txt"}')
echo "TXT download response:"
echo "$txt_response" | head -c 200
echo "..."
echo ""

# Step 6: Validate responses
echo "🔍 Step 6: Validating responses..."

# Check if all responses contain success
if echo "$pdf_response" | grep -q '"success":true'; then
    echo "✅ PDF download: SUCCESS"
else
    echo "❌ PDF download: FAILED"
    echo "PDF Error: $pdf_response"
fi

if echo "$docx_response" | grep -q '"success":true'; then
    echo "✅ DOCX download: SUCCESS"
else
    echo "❌ DOCX download: FAILED" 
    echo "DOCX Error: $docx_response"
fi

if echo "$txt_response" | grep -q '"success":true'; then
    echo "✅ TXT download: SUCCESS"
else
    echo "❌ TXT download: FAILED"
    echo "TXT Error: $txt_response"
fi

echo ""
echo "🎉 AUTOMATION TEST COMPLETED"
echo "=========================="
echo "Resume tested: Samridhi Resume 2025 Marketing"
echo "All format downloads tested: PDF, DOCX, TXT"