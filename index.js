const express = require("express");
const Book = require("./bookModel");
require("./db");

const app = express();
app.use(express.json());

/* =========================
   INSERT SAMPLE BOOKS (RUN ONCE)
   ========================= */
app.get("/insert", async (req, res) => {
    try {
        const count = await Book.countDocuments();
        if (count > 0) {
            return res.send("Books already inserted");
        }

        await Book.insertMany([
            { bookId: 1, title: "Java", author: "James", category: "Programming", publishedYear: 2016, availableCopies: 5 },
            { bookId: 2, title: "Python", author: "Guido", category: "Programming", publishedYear: 2018, availableCopies: 8 },
            { bookId: 3, title: "DBMS", author: "Navathe", category: "Database", publishedYear: 2014, availableCopies: 3 },
            { bookId: 4, title: "MongoDB", author: "Kristina", category: "Database", publishedYear: 2020, availableCopies: 6 },
            { bookId: 5, title: "AI", author: "Russell", category: "AI", publishedYear: 2019, availableCopies: 4 },
            { bookId: 6, title: "ML", author: "Andrew", category: "AI", publishedYear: 2017, availableCopies: 2 },
            { bookId: 7, title: "Web Tech", author: "Tim", category: "Web", publishedYear: 2015, availableCopies: 1 }
        ]);

        res.send("7 Books Inserted Successfully");
    } catch (err) {
        res.status(500).send("Error inserting books");
    }
});

/* =========================
   READ ALL BOOKS
   ========================= */
app.get("/books", async (req, res) => {
    try {
        const books = await Book.find();
        res.json(books);
    } catch (err) {
        res.status(500).send("Error fetching books");
    }
});

/* =========================
   UPDATE AVAILABLE COPIES
   (Browser friendly)
   ========================= */
app.get("/updateCopies/:bookId/:count", async (req, res) => {
    try {
        const book = await Book.findOne({ bookId: req.params.bookId });

        if (!book) return res.send("Book not found");

        const change = Number(req.params.count);
        if (book.availableCopies + change < 0) {
            return res.send("Negative copies not allowed");
        }

        book.availableCopies += change;
        await book.save();

        res.send("Copies updated successfully");
    } catch (err) {
        res.status(500).send("Error updating copies");
    }
});

/* =========================
   DELETE BOOK IF COPIES = 0
   ========================= */
app.get("/deleteIfNoCopies/:bookId", async (req, res) => {
    try {
        const book = await Book.findOne({ bookId: req.params.bookId });

        if (!book) return res.send("Book not found");

        if (book.availableCopies === 0) {
            await Book.deleteOne({ bookId: req.params.bookId });
            res.send("Book deleted successfully");
        } else {
            res.send("Cannot delete – copies still available");
        }
    } catch (err) {
        res.status(500).send("Error deleting book");
    }
});

/* =========================
   START SERVER
   ========================= */
app.listen(3000, () => {
    console.log("Server running on port 3000");
});
