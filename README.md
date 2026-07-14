# my url shortner project

this is my url shortener project! i built the backend using python and flask, and the frontend is just normal html/css and javascript (no weird frameworks). i also used sqlite for the database cause it was easier and didn't need any extra setup (i googled it).

---

## what's in the folders

```
raxaid-test/
│
├── backend/
│   ├── app.py            # the main file that runs the server
│   ├── routes.py         # has all the url endpoints
│   ├── db.py             # all the database stuff
│   ├── utils.py          # helper funtions to generate codes and check urls
│   └── requirements.txt  # list of python packages to install
│
└── frontend/
    ├── assets/           # logo image
    ├── index.html        # the actual website page
    ├── style.css         # makes it look nice with dark mode
    └── script.js         # handles button clicks and talking to the backend
```

---

## how to run it

### step 1: install the stuff
open your terminal, go into the backend folder, and install the required packages:
```bash
cd backend
pip install -r requirements.txt
```

### step 2: start the server
run the app file to start the backend:
```bash
python app.py
```
it should say its running on `http://localhost:5000`.

### step 3: open the website
just double click the `index.html` file in the frontend folder to open it in your browser. (make sure you leave the terminal running in the background so it works!)

---

## how the api works

- **POST /shorten**
  send it a long url, and it gives you back a short one.
- **GET /<short_code>**
  visit the short code and it redirects you to the real website.
- **GET /stats/<short_code>**
  shows how many times the link was clicked.

---

## edge cases i tested

- [x] tried leaving the input empty -> gives an error saying url is required
- [x] tried putting in garbage instead of a real link -> gives an invalid url error
- [x] tried going to a fake short code -> gives a 404 not found error
- [x] clicked the same link a bunch of times -> the visit counter goes up every time!

---

*built for my coding assignment*
