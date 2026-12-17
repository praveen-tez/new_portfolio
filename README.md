# Teja's Django CMS Portfolio

Welcome to your newly upgraded dynamic portfolio! This project has been transitioned from a static HTML/JS site to a dynamic **Django CMS**. This allows you to manage your homepage content, mobile navigation, and future pages directly from a user-friendly Admin Dashboard, without ever needing to touch the code again.

Most importantly, **your original custom case study designs have been 100% preserved**.

---

## 📂 Project File Structure
The project has been reorganized to support the Django backend while keeping your frontend files easy to find.

### Core Folders
*   **`assets/`**, **`css/`**, **`js/`**  
    These remain completely unchanged. All your images, fonts, PDFs, stylesheets, and Javascript files live here.
*   **`pages/`**  
    This folder contains all your custom HTML templates for case studies and dynamic pages (like Works, Contact, About). *Note: The only true static page is the 404 Error page.*
    *Example: `pages/case_studies/iTNT.html`*
*   **`portfolio/`**  
    This is the "Brain" of your Django app. It contains the database models (`models.py`), the admin panel configuration (`admin.py`), and the logic that routes URLs to your HTML files (`views.py`).
*   **`config/`**  
    Contains the core settings for your server (`settings.py`) and the master list of all website URLs (`urls.py`).

### Important Files
*   **`index.html`**  
    Your homepage template. It dynamically loops through the database to show your case study cards.
*   **`base.html`**  
    The "Master Template." It contains your Top Navbar, Mobile Bottom Bar, and Footer. All other pages (like `iTNT.html`) automatically wrap themselves inside this file so you only have to edit the footer in one place!
*   **`db.sqlite3`**  
    Your active database file containing all your Admin data. **Do not delete this!**

---

## 🛠 How to Use the Admin Dashboard

You can access your admin dashboard by going to:  
👉 **`http://127.0.0.1:8000/admin/`**  

*(If you haven't created a login yet, run `python3 manage.py createsuperuser` in your terminal).*

Inside the Admin Dashboard, you can manage three main things:

### 1. Case Studies (Homepage Cards)
Here you can control exactly what shows up on your homepage.
*   **Add a new case study:** Give it a title, a short description, and upload/link the cover image.
*   **"Coming Soon" vs "Active":** 
    *   If you **leave the `Website link` field EMPTY**, the homepage will automatically show a disabled "Coming Soon" button.
    *   If you **paste a URL (like `/project_4/`) into the `Website link`**, it will turn into a clickable "View Case Study" button!
*   **Reorder:** Use the `Order` number field to easily swap the positions of the cards on the homepage (1 goes first, 2 goes second, etc).

### 2. Mobile Navigation Links
You have full control over the mobile bottom bar!
*   The first **4 links** you create (ordered 1 through 4) will always show up permanently on the bottom bar.
*   Any links ordered **5 or higher** (like Privacy Policy, Blogs) will automatically be grouped into the pop-up **"More"** menu!

### 3. Dynamic Pages (Legal/Blogs)
If you need to quickly spin up a text-based page (like a Privacy Policy, Terms & Conditions, or a Blog Post):
1. Create a new `Page` in the admin.
2. Set the `slug` to something like `privacy-policy`.
3. Type your content into the rich text editor.
4. Your page will instantly be live at `http://127.0.0.1:8000/privacy-policy/`!

---

## 🚀 How to Add a New Project (admin only, no code)

1. Open `/admin/` and choose **Projects → Add**.
2. Fill in **1. The project**: title, category, tagline, short description and the two pictures.
3. Add the report under **Content blocks** at the bottom of the same page, then **Save**.

The project is then listed on the homepage, the investigation board, the Works page and the sitemap. Untick **Show on board / home / works** to leave it off any of them. The board grows when it runs out of space. The report page can be opened once it has content blocks; until then the card says "Coming soon".

Headings, buttons, form labels and other page sentences are under **Pages and text → Site texts**.

* **Board groups** (under Projects) name the lines of work on the homepage board and say which categories belong to each.
* **A new Page** can add its own link: set **Show a link in** to the top menu, footer or legal links. It can also hold content blocks.
* Adding something new asks you to confirm before it goes onto the website.

---

## 💻 Running the Server
Since this is now a Django application, **you must use the Django server**. The old `npm run dev` command is no longer needed to view the site.

To start the server, open your terminal and run:
```bash
source venv/bin/activate
python3 manage.py runserver
```
Then visit **`http://127.0.0.1:8000/`** in your browser.

## Site content export

`portfolio/fixtures/site_content.json` holds the site content (case studies, pages, logos, testimonials and settings). It has no contact messages or user accounts. Load it into a new, empty database:

```
python manage.py migrate
python manage.py loaddata site_content
python manage.py createsuperuser
```

Loading it into an existing database overwrites matching rows, including edits made in admin.
