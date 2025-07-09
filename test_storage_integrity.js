// Simple test to check if storage is working correctly
const testData = [
  { id: 29, expected: "should be Social Media Marketing" },
  { id: 30, expected: "should be different content" },
  { id: 31, expected: "should be different content" },
  { id: 32, expected: "should be Product Manager content" }
];

testData.forEach(test => {
  fetch(`http://localhost:5000/api/analysis/${test.id}`)
    .then(r => r.json())
    .then(data => {
      console.log(`Resume ${test.id}: Status ${data.status}, Analysis ID ${data.analysis?.id}`);
    });
});
