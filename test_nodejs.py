import requests

# Test the Node.js to Python connection
response = requests.post('http://localhost:5001/api/recommend', 
                        json={'careerPath': {'title': 'Software Engineer'}})

print("Status Code:", response.status_code)
print("Response:", response.text)
