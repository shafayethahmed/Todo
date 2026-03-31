<?php
namespace App\Http\Controllers;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Todo;

class TodoController extends Controller
{
    public function index()
    {  
        //Fetch Data from db
        return Todo::orderBy('created_at', 'desc')->get();
    }

    //Storing information in DB
    public function store(Request $request)
    {
        $request->validate([
            'value' => 'required|string|max:255',
        ]);
        return Todo::create([
            'value' => $request->value,
            'complete' => false, 
        ]);
    }

    public function show(Todo $todo)
    {
        return $todo;
    }

    // Task Edit
    public function update(Request $request, Todo $todo)
    {
        $todo->update($request->only(['value', 'complete']));
        return $todo;
    }

    // ৫. For Delete Task
    public function destroy(Todo $todo)
    {
        $todo->delete();
        return response()->json(['message' => 'Task deleted successfully']);
    }
}
