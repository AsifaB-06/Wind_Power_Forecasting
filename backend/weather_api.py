import requests

API_KEY = "80c79a8e247e9ca5baa94354f8505eae"
CITY = "Coimbatore"

url = f"https://api.openweathermap.org/data/2.5/weather?q={CITY}&appid={API_KEY}&units=metric"

response = requests.get(url)

data = response.json()

print(data)